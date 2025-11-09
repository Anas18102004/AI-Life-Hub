import asyncio
import json
import logging
from typing import Dict, Set, Optional, Callable, Any, Awaitable
from fastapi import WebSocket, WebSocketDisconnect
from contextlib import asynccontextmanager
from collections import defaultdict

logger = logging.getLogger(__name__)

class ConnectionManager:
    """Manages WebSocket connections for real-time SDK events"""
    
    def __init__(self):
        self.active_connections: Dict[str, Dict[str, WebSocket]] = defaultdict(dict)
        self.user_handlers: Dict[str, Set[Callable[[str, Dict], Awaitable[None]]]] = defaultdict(set)
        self.lock = asyncio.Lock()
    
    async def connect(self, websocket: WebSocket, user_id: str, device_id: str):
        """Register a new WebSocket connection"""
        await websocket.accept()
        async with self.lock:
            self.active_connections[user_id][device_id] = websocket
        logger.info(f"WebSocket connected: user={user_id}, device={device_id}")
    
    async def disconnect(self, user_id: str, device_id: str):
        """Remove a WebSocket connection"""
        async with self.lock:
            if user_id in self.active_connections and device_id in self.active_connections[user_id]:
                del self.active_connections[user_id][device_id]
                if not self.active_connections[user_id]:
                    del self.active_connections[user_id]
        logger.info(f"WebSocket disconnected: user={user_id}, device={device_id}")
    
    async def broadcast_to_user(self, user_id: str, message: Dict):
        """Send a message to all devices of a user"""
        if user_id not in self.active_connections:
            return
        
        message_str = json.dumps(message)
        tasks = []
        
        for device_id, connection in list(self.active_connections[user_id].items()):
            try:
                tasks.append(connection.send_text(message_str))
            except Exception as e:
                logger.error(f"Error sending to {user_id}/{device_id}: {e}")
                await self.disconnect(user_id, device_id)
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
    
    async def send_to_device(self, user_id: str, device_id: str, message: Dict):
        """Send a message to a specific device"""
        try:
            if user_id in self.active_connections and device_id in self.active_connections[user_id]:
                await self.active_connections[user_id][device_id].send_json(message)
                return True
            return False
        except Exception as e:
            logger.error(f"Error sending to device {device_id}: {e}")
            await self.disconnect(user_id, device_id)
            return False
    
    def register_handler(self, event_type: str, handler: Callable[[str, Dict], Awaitable[None]]):
        """Register a handler for a specific event type"""
        self.user_handlers[event_type].add(handler)
    
    async def handle_event(self, user_id: str, event: Dict):
        """Process an incoming event with registered handlers"""
        event_type = event.get("event_type")
        if not event_type:
            logger.warning("Received event without type")
            return
        
        handlers = self.user_handlers.get(event_type, set())
        if not handlers:
            logger.debug(f"No handlers registered for event type: {event_type}")
            return
        
        tasks = [handler(user_id, event) for handler in handlers]
        await asyncio.gather(*tasks, return_exceptions=True)

# Singleton instance
websocket_manager = ConnectionManager()

@asynccontextmanager
async def websocket_connection(websocket: WebSocket, user_id: str, device_id: str):
    """Context manager for WebSocket connection lifecycle"""
    await websocket_manager.connect(websocket, user_id, device_id)
    try:
        yield
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected: {user_id}/{device_id}")
    except Exception as e:
        logger.error(f"WebSocket error for {user_id}/{device_id}: {e}")
    finally:
        await websocket_manager.disconnect(user_id, device_id)
