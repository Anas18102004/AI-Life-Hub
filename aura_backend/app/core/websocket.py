from typing import Dict, Set, Optional
from fastapi import WebSocket, WebSocketDisconnect
import json
import logging
from uuid import UUID, uuid4

logger = logging.getLogger(__name__)

class ConnectionManager:
    """Manages WebSocket connections and broadcasts messages"""
    
    def __init__(self):
        self.active_connections: Dict[str, Dict[str, WebSocket]] = {}
        
    async def connect(self, websocket: WebSocket, user_id: str, client_id: str):
        """Add a new WebSocket connection"""
        await websocket.accept()
        
        if user_id not in self.active_connections:
            self.active_connections[user_id] = {}
            
        self.active_connections[user_id][client_id] = websocket
        logger.info(f"WebSocket connected: {user_id} ({client_id})")
        
    def disconnect(self, user_id: str, client_id: str):
        """Remove a WebSocket connection"""
        if user_id in self.active_connections:
            if client_id in self.active_connections[user_id]:
                del self.active_connections[user_id][client_id]
                logger.info(f"WebSocket disconnected: {user_id} ({client_id})")
                
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
                
    async def send_personal_message(self, message: dict, user_id: str, client_id: str):
        """Send a message to a specific client"""
        if user_id in self.active_connections and client_id in self.active_connections[user_id]:
            websocket = self.active_connections[user_id][client_id]
            try:
                await websocket.send_json(message)
            except Exception as e:
                logger.error(f"Error sending WebSocket message: {str(e)}")
                self.disconnect(user_id, client_id)
                
    async def broadcast_to_user(self, message: dict, user_id: str, exclude: Optional[set] = None):
        """Send a message to all connections for a user"""
        if user_id not in self.active_connections:
            return
            
        exclude = exclude or set()
        disconnected = []
        
        for client_id, websocket in self.active_connections[user_id].items():
            if client_id in exclude:
                continue
                
            try:
                await websocket.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to {user_id} ({client_id}): {str(e)}")
                disconnected.append((user_id, client_id))
        
        # Clean up disconnected clients
        for uid, cid in disconnected:
            self.disconnect(uid, cid)

# Singleton instance
connection_manager = ConnectionManager()
