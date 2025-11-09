from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class MongoDB:
    client: AsyncIOMotorClient = None
    db: AsyncIOMotorDatabase = None

    @classmethod
    async def connect_to_mongo(cls):
        """Connect to MongoDB and set up the database."""
        try:
            cls.client = AsyncIOMotorClient(settings.MONGODB_URI)
            cls.db = cls.client[settings.MONGODB_DB]
            # Test the connection
            await cls.db.command('ping')
            logger.info("Successfully connected to MongoDB")
            
            # Initialize collections and indexes
            await cls.initialize_collections()
            
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise

    @classmethod
    async def close_mongo_connection(cls):
        """Close MongoDB connection."""
        if cls.client is not None:
            cls.client.close()
            logger.info("Closed MongoDB connection")

    @classmethod
    async def get_database(cls) -> AsyncIOMotorDatabase:
        """Get database instance."""
        if cls.db is None:
            await cls.connect_to_mongo()
        return cls.db

    @classmethod
    async def initialize_collections(cls):
        """Initialize collections and indexes."""
        db = await cls.get_database()
        
        # Users collection
        await db.users.create_index("email", unique=True)
        await db.users.create_index("username", unique=True)
        
        # Sessions collection
        await db.sessions.create_index("user_id")
        await db.sessions.create_index("expires_at", expireAfterSeconds=0)  # TTL index
        
        # Tasks collection
        await db.tasks.create_index("user_id")
        await db.tasks.create_index([("title", "text"), ("description", "text")])
        
        # Integrations collection
        await db.integrations.create_index("user_id")
        await db.integrations.create_index([("user_id", 1), ("provider", 1)], unique=True)
        
        # Agent sessions collection
        await db.agent_sessions.create_index("session_id", unique=True)
        await db.agent_sessions.create_index("user_id")
        await db.agent_sessions.create_index("created_at")
        
        logger.info("MongoDB collections and indexes initialized")

# Global MongoDB instance
mongodb = MongoDB()

# Helper functions for dependency injection
async def get_db() -> AsyncIOMotorDatabase:
    """Get database instance for dependency injection."""
    return await mongodb.get_database()

# Alias for easier imports
connect_to_mongo = mongodb.connect_to_mongo
close_mongo_connection = mongodb.close_mongo_connection
get_database = mongodb.get_database
