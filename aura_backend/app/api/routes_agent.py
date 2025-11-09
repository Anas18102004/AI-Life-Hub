from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Dict, Any, Optional
from datetime import datetime
import json
import logging
import uuid

from app.core.security import get_current_user
from app.agents.simple_workflow import SimpleAuraAgent  # Simple 3-agent workflow with memory
from app.config import settings
from app.db.database import get_db

router = APIRouter()
logger = logging.getLogger(__name__)

# In-memory store for active WebSocket connections
active_connections: Dict[str, WebSocket] = {}

# ✅ Create agent ONCE and reuse it (so MemorySaver persists)
_agent_instance = None

def get_agent():
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = SimpleAuraAgent()
    return _agent_instance

class AgentRequest(BaseModel):
    """Request model for the /ask endpoint"""
    prompt: str
    context: Optional[Dict[str, Any]] = None
    session_id: Optional[str] = None
    
class AgentResponse(BaseModel):
    """Response model for the /ask endpoint"""
    status: str
    message: Optional[str] = None
    session_id: str
    response: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

@router.post("/ask")
async def ask_agent(
    request: AgentRequest,
    current_user: Dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Process a user query through the AURA agent pipeline
    """
    try:
        logger.info(f"Processing: {request.prompt[:50]}...")
        
        # Get the singleton agent instance (preserves memory across requests)
        agent = get_agent()
        
        # Generate session ID if not provided
        session_id = request.session_id or f"sess_{str(uuid.uuid4())}"
        
        # Get user_id from current_user
        user_id = str(current_user["_id"])
        
        # Get response from agent (with memory + user_id for database operations)
        response_text = await agent.chat(request.prompt, session_id, user_id)
        
        # Save to database
        await db.sessions.update_one(
            {'session_id': session_id},
            {'$set': {
                'user_id': str(current_user['_id']),
                'input': request.prompt,
                'output': {'text': response_text},
                'timestamp': datetime.utcnow()
            }},
            upsert=True
        )
        
        # Return response
        return {
            'status': 'success',
            'message': response_text,
            'session_id': session_id,
            'response': {
                'text': response_text,
                'context': {}
            }
        }
        
    except Exception as e:
        logger.error(f"Error in agent processing: {str(e)}", exc_info=True)
        import traceback
        traceback.print_exc()
        return {
            'status': 'error',
            'error': f"Failed to process request: {str(e)}",
            'session_id': request.session_id or f"sess_{str(uuid.uuid4())}",
            'message': f'Error: {str(e)}'
        }

@router.websocket("/ws/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str, token: str = None):
    """
    WebSocket endpoint for real-time agent updates
    """
    # Validate token before accepting connection
    if not token:
        logger.warning(f"WebSocket connection rejected: No token provided for session {session_id}")
        await websocket.close(code=1008, reason="Authentication required")
        return
    
    try:
        # Validate the token using the same logic as get_current_user
        from jose import jwt, JWTError
        from app.config import settings
        
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username = payload.get("sub")
        
        if not username:
            logger.warning(f"WebSocket connection rejected: Invalid token for session {session_id}")
            await websocket.close(code=1008, reason="Invalid authentication token")
            return
            
        logger.info(f"WebSocket authenticated for user: {username}, session: {session_id}")
        
    except JWTError as e:
        logger.warning(f"WebSocket JWT validation failed for session {session_id}: {str(e)}")
        await websocket.close(code=1008, reason="Invalid authentication token")
        return
    except Exception as e:
        logger.error(f"WebSocket authentication error for session {session_id}: {str(e)}")
        await websocket.close(code=1011, reason="Authentication error")
        return
    
    await websocket.accept()
    active_connections[session_id] = websocket
    logger.info(f"WebSocket connected for session: {session_id}")
    
    try:
        while True:
            try:
                # Wait for any message from the client (heartbeat)
                data = await websocket.receive_text()
                
                # Parse the incoming message
                try:
                    message = json.loads(data)
                    logger.debug(f"Received WebSocket message: {message}")
                    
                    # Handle different message types
                    if message.get('type') == 'ping':
                        # Respond to ping with pong
                        await websocket.send_json({
                            'type': 'pong',
                            'timestamp': datetime.utcnow().isoformat()
                        })
                    
                except json.JSONDecodeError:
                    logger.warning(f"Invalid JSON received: {data}")
                
            except WebSocketDisconnect:
                logger.info(f"WebSocket disconnected for session: {session_id}")
                break
                
            except Exception as e:
                logger.error(f"Error processing WebSocket message: {str(e)}", exc_info=True)
                await websocket.send_json({
                    'type': 'error',
                    'error': 'Error processing message',
                    'details': str(e)
                })
    
    except Exception as e:
        logger.error(f"WebSocket error for session {session_id}: {str(e)}", exc_info=True)
        
    finally:
        if session_id in active_connections:
            del active_connections[session_id]
            logger.info(f"WebSocket connection closed for session: {session_id}")
            
        try:
            await websocket.close()
        except Exception as e:
            logger.error(f"Error closing WebSocket: {str(e)}")

async def broadcast_to_session(session_id: str, message: Dict[str, Any]):
    """Send a message to a specific WebSocket session"""
    if session_id in active_connections:
        try:
            await active_connections[session_id].send_json(message)
        except Exception as e:
            logger.error(f"Failed to send WebSocket message: {str(e)}")
            # Clean up the connection if it's no longer valid
            del active_connections[session_id]

# Register startup and shutdown event handlers
@router.on_event("startup")
async def startup_event():
    """Initialize agent resources on startup"""
    # Initialize any required services here
    logger.info("Agent router started")

@router.on_event("shutdown")
async def shutdown_event():
    """Clean up resources on shutdown"""
    # Close all WebSocket connections
    for websocket in active_connections.values():
        try:
            await websocket.close()
        except Exception as e:
            logger.error(f"Error closing WebSocket: {str(e)}")
    active_connections.clear()
    logger.info("Agent router stopped")
