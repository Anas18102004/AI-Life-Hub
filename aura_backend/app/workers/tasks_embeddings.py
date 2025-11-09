"""
Background tasks for generating and managing vector embeddings.
"""
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Literal, Union

from celery.utils.log import get_task_logger
from pymongo import UpdateOne
import numpy as np

from app.core.celery_app import celery_app
from app.db.database import get_database
from app.services.ai.embeddings import get_embedding_model
from app.core.config import settings

logger = get_task_logger(__name__)

# Define content types that can be embedded
ContentType = Literal["task", "note", "document", "conversation"]

@celery_app.task(bind=True, max_retries=3)
async def generate_embedding(
    self,
    content_type: ContentType,
    content_id: str,
    text: str,
    model: str = "text-embedding-3-small",
    user_id: Optional[str] = None,
    metadata: Optional[Dict[str, Any]] = None
):
    """
    Generate and store an embedding for a piece of content.
    
    Args:
        content_type: Type of content (task, note, document, conversation)
        content_id: Unique identifier for the content
        text: Text content to generate embedding for
        model: Name of the embedding model to use
        user_id: Optional user ID for user-specific embeddings
        metadata: Additional metadata to store with the embedding
    """
    try:
        db = await get_database()
        
        # Check if we already have a recent embedding for this content
        existing = await db["embeddings"].find_one({
            "content_type": content_type,
            "content_id": content_id,
            "model": model,
            "updated_at": {"$gt": datetime.utcnow() - timedelta(days=30)}
        })
        
        if existing and not settings.REGENERATE_EMBEDDINGS:
            logger.debug(f"Using existing embedding for {content_type}/{content_id}")
            return {
                "status": "cached",
                "embedding_id": str(existing["_id"]),
                "content_type": content_type,
                "content_id": content_id
            }
        
        # Get the embedding model
        embedding_model = get_embedding_model(model)
        
        # Generate the embedding
        embedding = await embedding_model.embed_text(text)
        
        # Convert to list for JSON serialization
        embedding_list = embedding.tolist() if hasattr(embedding, 'tolist') else list(embedding)
        
        # Prepare the document
        doc = {
            "content_type": content_type,
            "content_id": content_id,
            "user_id": user_id,
            "model": model,
            "embedding": embedding_list,
            "dimensions": len(embedding_list),
            "metadata": metadata or {},
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Update or insert the embedding
        result = await db["embeddings"].update_one(
            {
                "content_type": content_type,
                "content_id": content_id,
                "model": model
            },
            {"$set": doc},
            upsert=True
        )
        
        # Get the document ID
        if result.upserted_id:
            doc_id = str(result.upserted_id)
        else:
            doc = await db["embeddings"].find_one({
                "content_type": content_type,
                "content_id": content_id,
                "model": model
            })
            doc_id = str(doc["_id"])
        
        logger.info(f"Generated {model} embedding for {content_type}/{content_id}")
        
        return {
            "status": "success",
            "embedding_id": doc_id,
            "content_type": content_type,
            "content_id": content_id,
            "dimensions": len(embedding_list)
        }
        
    except Exception as e:
        logger.error(
            f"Error generating embedding for {content_type}/{content_id}: {str(e)}",
            exc_info=True
        )
        raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3)
async def batch_generate_embeddings(
    self,
    content_type: ContentType,
    items: List[Dict[str, Any]],
    model: str = "text-embedding-3-small",
    user_id: Optional[str] = None
):
    """
    Generate embeddings for multiple pieces of content in a batch.
    
    Args:
        content_type: Type of content (task, note, document, conversation)
        items: List of dicts with 'id' and 'text' keys
        model: Name of the embedding model to use
        user_id: Optional user ID for user-specific embeddings
    """
    try:
        db = await get_database()
        embedding_model = get_embedding_model(model)
        
        # Filter out items that already have recent embeddings
        content_ids = [item["id"] for item in items]
        
        existing_embeddings = await db["embeddings"].find({
            "content_type": content_type,
            "content_id": {"$in": content_ids},
            "model": model,
            "updated_at": {"$gt": datetime.utcnow() - timedelta(days=30)}
        }).to_list(None)
        
        existing_ids = {e["content_id"] for e in existing_embeddings}
        items_to_process = [
            item for item in items 
            if item["id"] not in existing_ids or settings.REGENERATE_EMBEDDINGS
        ]
        
        if not items_to_process:
            logger.info(f"All {len(items)} {content_type} items already have embeddings")
            return {
                "status": "cached",
                "processed": 0,
                "cached": len(items)
            }
        
        # Batch process items
        batch_size = 50  # Adjust based on API limits
        processed = 0
        
        for i in range(0, len(items_to_process), batch_size):
            batch = items_to_process[i:i + batch_size]
            texts = [item["text"] for item in batch]
            
            # Generate embeddings in batch
            embeddings = await embedding_model.embed_batch(texts)
            
            # Prepare bulk operations
            operations = []
            for item, embedding in zip(batch, embeddings):
                embedding_list = embedding.tolist() if hasattr(embedding, 'tolist') else list(embedding)
                
                doc = {
                    "content_type": content_type,
                    "content_id": item["id"],
                    "user_id": user_id,
                    "model": model,
                    "embedding": embedding_list,
                    "dimensions": len(embedding_list),
                    "metadata": item.get("metadata", {}),
                    "created_at": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                }
                
                operations.append(
                    UpdateOne(
                        {
                            "content_type": content_type,
                            "content_id": item["id"],
                            "model": model
                        },
                        {"$set": doc},
                        upsert=True
                    )
                )
            
            # Execute bulk write
            if operations:
                await db["embeddings"].bulk_write(operations, ordered=False)
                processed += len(batch)
                logger.info(f"Processed {len(batch)} {content_type} embeddings (total: {processed})")
        
        logger.info(f"Generated {processed} new embeddings for {content_type} (cached: {len(existing_embeddings)})")
        
        return {
            "status": "success",
            "processed": processed,
            "cached": len(existing_embeddings)
        }
        
    except Exception as e:
        logger.error(f"Error in batch_generate_embeddings: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=300 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3)
async def find_similar_content(
    self,
    query_text: str,
    content_type: Optional[ContentType] = None,
    user_id: Optional[str] = None,
    model: str = "text-embedding-3-small",
    limit: int = 5,
    min_score: float = 0.7
):
    """
    Find content similar to the query text using vector similarity search.
    
    Args:
        query_text: Text to find similar content for
        content_type: Optional content type filter
        user_id: Optional user ID filter
        model: Embedding model to use
        limit: Maximum number of results to return
        min_score: Minimum similarity score (0-1)
    """
    try:
        db = await get_database()
        embedding_model = get_embedding_model(model)
        
        # Generate embedding for the query
        query_embedding = await embedding_model.embed_text(query_text)
        query_embedding_list = query_embedding.tolist() if hasattr(query_embedding, 'tolist') else list(query_embedding)
        
        # Build the aggregation pipeline
        pipeline = [
            {
                "$vectorSearch": {
                    "index": "embedding_index",
                    "path": "embedding",
                    "queryVector": query_embedding_list,
                    "numCandidates": limit * 10,  # Consider more candidates for better results
                    "limit": limit,
                    **(
                        {"filter": {"content_type": content_type}}
                        if content_type else {}
                    )
                }
            },
            {
                "$project": {
                    "content_type": 1,
                    "content_id": 1,
                    "user_id": 1,
                    "metadata": 1,
                    "score": {"$meta": "vectorSearchScore"}
                }
            },
            {"$match": {"score": {"$gte": min_score}}},
            {"$sort": {"score": -1}},
            {"$limit": limit}
        ]
        
        # Add user filter if provided
        if user_id:
            pipeline.insert(1, {"$match": {"user_id": user_id}})
        
        # Execute the search
        results = await db["embeddings"].aggregate(pipeline).to_list(limit)
        
        return {
            "status": "success",
            "results": [
                {
                    "content_type": r["content_type"],
                    "content_id": r["content_id"],
                    "score": r["score"],
                    "metadata": r.get("metadata", {})
                }
                for r in results
            ]
        }
        
    except Exception as e:
        logger.error(f"Error in find_similar_content: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))
