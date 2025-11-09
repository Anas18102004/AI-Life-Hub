from abc import ABC, abstractmethod
from typing import Any, Dict, Optional, TypedDict, List
from pydantic import BaseModel
import logging

logger = logging.getLogger(__name__)

class AgentContext(TypedDict):
    """Context passed between agents in the pipeline"""
    user_id: str
    session_id: str
    input_text: str
    plan: Optional[Dict[str, Any]]
    action_result: Optional[Dict[str, Any]]
    response: Optional[str]
    metadata: Dict[str, Any]

class AgentOutput(BaseModel):
    """Standard output format for agents"""
    status: str  # success, error, requires_auth
    message: str
    data: Optional[Dict[str, Any]] = None
    requires_auth: bool = False
    auth_url: Optional[str] = None

class BaseAgent(ABC):
    """Base class for all agents in the pipeline"""
    
    def __init__(self, name: str):
        self.name = name
        self.logger = logging.getLogger(f"agent.{name}")
    
    async def process(self, context: AgentContext) -> AgentContext:
        """Process the context and return updated context"""
        self.logger.info(f"{self.name} processing")
        try:
            return await self._process(context)
        except Exception as e:
            self.logger.error(f"Error in {self.name}: {str(e)}", exc_info=True)
            context['error'] = str(e)
            return context
    
    @abstractmethod
    async def _process(self, context: AgentContext) -> AgentContext:
        """Implement this method in subclasses"""
        raise NotImplementedError
    
    def get_websocket_update(self, status: str, message: str) -> Dict[str, str]:
        """Generate a standardized WebSocket update message"""
        return {
            "event": "agent.node.update",
            "node": self.name,
            "status": status,
            "message": message
        }
