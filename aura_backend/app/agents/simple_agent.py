"""
Simple AURA Agent with LangGraph Memory
Fast, simple, and remembers conversation context
"""

from typing import Annotated, TypedDict
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import MemorySaver
from app.config import settings
import logging

logger = logging.getLogger(__name__)


# Define the conversation state
class ConversationState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]


# Simple model node - just calls Gemini
def chat_model(state: ConversationState):
    """Process messages with Gemini and return response"""
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.7,
        max_output_tokens=1024,
    )
    
    # Add system message if this is the first message
    messages = state["messages"]
    if len(messages) == 1:
        system_msg = AIMessage(content="")
        system_msg.content = (
            "You are AURA, a helpful AI assistant. "
            "You remember conversation context and provide concise, friendly responses. "
            "Keep responses brief (1-2 sentences) unless more detail is needed."
        )
        messages = [system_msg] + messages
    
    # Get response from Gemini
    response = llm.invoke(messages)
    
    return {"messages": [response]}


# Build the graph with memory
memory = MemorySaver()
graph = StateGraph(ConversationState)
graph.add_node("chat", chat_model)
graph.add_edge(START, "chat")
graph.add_edge("chat", END)

# Compile with memory checkpointer
app = graph.compile(checkpointer=memory)


class SimpleAuraAgent:
    """Simple AURA agent with conversation memory"""
    
    def __init__(self):
        self.app = app
        self.logger = logging.getLogger(__name__)
    
    async def chat(self, user_message: str, session_id: str) -> str:
        """
        Send a message and get a response
        
        Args:
            user_message: The user's message
            session_id: Session ID for conversation memory
            
        Returns:
            AURA's response text
        """
        try:
            # Create config with thread_id for memory
            config = {"configurable": {"thread_id": session_id}}
            
            # Invoke the graph
            result = await self.app.ainvoke(
                {"messages": [HumanMessage(content=user_message)]},
                config=config
            )
            
            # Extract the last message (AURA's response)
            if result and "messages" in result and result["messages"]:
                last_message = result["messages"][-1]
                return last_message.content
            
            return "I'm here to help! What can I do for you?"
            
        except Exception as e:
            self.logger.error(f"Error in chat: {str(e)}", exc_info=True)
            return f"I encountered an error: {str(e)}"
    
    def get_conversation_history(self, session_id: str) -> list:
        """Get conversation history for a session"""
        try:
            config = {"configurable": {"thread_id": session_id}}
            state = self.app.get_state(config)
            if state and hasattr(state, 'values') and 'messages' in state.values:
                return state.values['messages']
            return []
        except Exception as e:
            self.logger.error(f"Error getting history: {str(e)}")
            return []
