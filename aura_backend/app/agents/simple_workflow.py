"""
Compact 3-Agent LangGraph workflow:
Planner -> Action -> Response
Uses ChatGoogleGenerativeAI + in-memory thread-scoped MemorySaver.
Now correctly recalls previous context across turns.
"""

import json
import logging
import re
from typing import Annotated, TypedDict, Dict, Any, List
from datetime import datetime

from langchain_core.messages import SystemMessage, HumanMessage, AIMessage, BaseMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import MemorySaver
from app.config import settings  # ensure settings.GEMINI_API_KEY exists
from app.db.task_repository import task_repository
from app.db.integration_repository import integration_repository
from app.models.task import TaskCreate
from app.core.websocket import connection_manager

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

# ==== LangGraph State ====
class WorkflowState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    user_input: str
    user_id: str  # ✅ Added for database operations
    plan: Dict[str, Any]
    action_result: Dict[str, Any]
    final_response: str


# ==== JSON extractor ====
_SIMPLE_JSON_RE = re.compile(r"\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}", re.DOTALL)

def extract_first_json(text: str) -> str:
    """Return first {...} block; raises if none."""
    if not text:
        raise ValueError("empty text")
    fenced = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fenced:
        return fenced.group(1).strip()
    m = _SIMPLE_JSON_RE.search(text)
    if m:
        return m.group(1).strip()
    raise ValueError("no JSON object found")


# ==== Node 1 – Planner ====
def planner_agent(state: WorkflowState):
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.2,
    )
    
    prompt = (
        "Analyze the user request and return JSON only.\n"
        "Schema: {\"intent\":\"chat|task|plan|insight|integration|settings|sdk\",\"tool\":\"tasks|planner|insights|integrations|settings|sdk|none\",\"action\":{\"description\":\"...\",\"date\":\"YYYY-MM-DD\",\"time\":\"HH:MM\"}}\n\n"
        "Examples:\n"
        "- 'Create a task' → {\"intent\":\"task\",\"tool\":\"tasks\",\"action\":{\"description\":\"...\"}}\n"
        "- 'Plan my day' → {\"intent\":\"plan\",\"tool\":\"planner\",\"action\":{\"type\":\"day\"}}\n"
        "- 'Show my stats' → {\"intent\":\"insight\",\"tool\":\"insights\",\"action\":{}}\n"
        "- 'Connect Gmail' → {\"intent\":\"integration\",\"tool\":\"integrations\",\"action\":{\"provider\":\"gmail\"}}\n\n"
        f"User: {state.get('user_input','')}"
    )
    try:
        resp = llm.invoke([HumanMessage(content=prompt)])
        raw = getattr(resp, "content", str(resp)).strip()
        try:
            plan = json.loads(extract_first_json(raw))
        except Exception:
            plan = json.loads(raw)
        if not isinstance(plan, dict):
            raise ValueError("Planner returned non-dict JSON")
        return {"plan": plan}
    except Exception as e:
        logger.warning("Planner fallback due to: %s", e)
        return {"plan": {"intent": "chat", "tool": "none", "action": {"description": ""}}}


# ==== Node 2 – Action ====
async def action_agent(state: WorkflowState):
    """
    Execute actions for ALL 6 dashboard pages with real-time WebSocket updates.
    Pages: Chat, Tasks, Insights, Integrations, Settings, SDK
    """
    plan = state.get("plan") or {}
    tool = (plan.get("tool") or "none").lower()
    action = plan.get("action") or {}
    user_id = state.get("user_id")
    
    try:
        # ===== 1. PLANNER (Plan my day/week) =====
        if tool == "planner":
            plan_type = action.get("type", "day")
            
            # Use LLM to generate a realistic daily plan
            llm = ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",
                google_api_key=settings.GEMINI_API_KEY,
                temperature=0.7,
            )
            
            planning_prompt = f"""Create a realistic daily plan with 5-7 tasks for a productive day.
Return ONLY a JSON array of tasks, each with: title, time, description.
Example: [{{"title":"Morning workout","time":"07:00","description":"30 min exercise"}},{{"title":"Team meeting","time":"10:00","description":"Weekly sync"}}]

Generate a {plan_type} plan now:"""
            
            try:
                plan_resp = llm.invoke([HumanMessage(content=planning_prompt)])
                plan_text = getattr(plan_resp, "content", str(plan_resp)).strip()
                
                # Extract JSON from response
                import re
                json_match = re.search(r'\[.*\]', plan_text, re.DOTALL)
                if json_match:
                    tasks_to_create = json.loads(json_match.group())
                else:
                    tasks_to_create = json.loads(plan_text)
                
                # Create all tasks
                created_tasks = []
                today = datetime.utcnow().strftime("%Y-%m-%d")
                
                for task_item in tasks_to_create[:7]:  # Limit to 7 tasks
                    task_data = TaskCreate(
                        title=task_item.get("title", "Planned task"),
                        description=task_item.get("description", ""),
                        date=today,
                        time=task_item.get("time"),
                        metadata={"created_via": "ai_planner", "ai_generated": True, "plan_type": plan_type}
                    )
                    
                    task = await task_repository.create_task(user_id, task_data)
                    created_tasks.append(task)
                    logger.info(f"✅ Planned task created: {task.id} - {task.title}")
                
                # Send WebSocket notification for all tasks
                try:
                    await connection_manager.broadcast_to_user(
                        {
                            "event": "tasks_planned",
                            "tasks": [t.dict() for t in created_tasks],
                            "count": len(created_tasks),
                            "timestamp": datetime.utcnow().isoformat(),
                            "source": "ai_planner"
                        },
                        user_id=user_id
                    )
                except Exception as ws_error:
                    logger.warning(f"WebSocket failed: {ws_error}")
                
                task_list = "\n".join([f"• {t.time or 'Anytime'}: {t.title}" for t in created_tasks])
                
                result = {
                    "status": "ok",
                    "message": f"I've planned your {plan_type} with {len(created_tasks)} tasks:\n\n{task_list}",
                    "data": {
                        "page": "/tasks",
                        "action": "view",
                        "tasks_created": len(created_tasks)
                    }
                }
                
            except Exception as plan_error:
                logger.exception(f"Planning error: {plan_error}")
                result = {
                    "status": "error",
                    "message": f"I had trouble creating the plan: {str(plan_error)}"
                }
        
        # ===== 2. TASKS =====
        elif tool == "tasks":
            title = action.get("description", "Untitled task")
            description = action.get("details")
            task_date = action.get("date") or datetime.utcnow().strftime("%Y-%m-%d")
            task_time = action.get("time")
            
            task_data = TaskCreate(
                title=title,
                description=description,
                date=task_date,
                time=task_time,
                metadata={"created_via": "ai_chat", "ai_generated": True}
            )
            
            task = await task_repository.create_task(user_id, task_data)
            logger.info(f"✅ Task created: {task.id} - {title}")
            
            # Real-time notification
            try:
                await connection_manager.broadcast_to_user(
                    {
                        "event": "task_created",
                        "task": task.dict(),
                        "timestamp": datetime.utcnow().isoformat(),
                        "source": "ai_chat"
                    },
                    user_id=user_id
                )
            except Exception as ws_error:
                logger.warning(f"WebSocket failed: {ws_error}")
            
            result = {
                "status": "ok",
                "message": f"Task created: {title}",
                "item_id": task.id,
                "data": task.dict()
            }
        
        # ===== 2. INSIGHTS =====
        elif tool == "insights":
            # Trigger insights refresh
            try:
                await connection_manager.broadcast_to_user(
                    {
                        "event": "insights_requested",
                        "timestamp": datetime.utcnow().isoformat(),
                        "source": "ai_chat",
                        "action": "refresh"
                    },
                    user_id=user_id
                )
            except Exception as ws_error:
                logger.warning(f"WebSocket failed: {ws_error}")
            
            result = {
                "status": "ok",
                "message": "Fetching your productivity insights...",
                "data": {"action": "view_insights", "page": "/insights"}
            }
        
        # ===== 3. INTEGRATIONS =====
        elif tool == "integrations":
            provider = action.get("provider", "").lower()
            
            # Notify frontend to open integrations
            try:
                await connection_manager.broadcast_to_user(
                    {
                        "event": "integration_requested",
                        "provider": provider,
                        "timestamp": datetime.utcnow().isoformat(),
                        "source": "ai_chat",
                        "action": "connect" if provider else "view"
                    },
                    user_id=user_id
                )
            except Exception as ws_error:
                logger.warning(f"WebSocket failed: {ws_error}")
            
            if provider:
                result = {
                    "status": "ok",
                    "message": f"Opening {provider.title()} connection...",
                    "data": {"action": "connect", "provider": provider, "page": "/integrations"}
                }
            else:
                result = {
                    "status": "ok",
                    "message": "Opening integrations page...",
                    "data": {"action": "view", "page": "/integrations"}
                }
        
        # ===== 4. SETTINGS =====
        elif tool == "settings":
            setting_key = action.get("key", "")
            setting_value = action.get("value", "")
            
            # Notify frontend about settings change
            try:
                await connection_manager.broadcast_to_user(
                    {
                        "event": "settings_updated",
                        "key": setting_key,
                        "value": setting_value,
                        "timestamp": datetime.utcnow().isoformat(),
                        "source": "ai_chat"
                    },
                    user_id=user_id
                )
            except Exception as ws_error:
                logger.warning(f"WebSocket failed: {ws_error}")
            
            result = {
                "status": "ok",
                "message": "Opening settings..." if not setting_key else f"Updated {setting_key}",
                "data": {"action": "view", "page": "/settings", "key": setting_key}
            }
        
        # ===== 5. SDK =====
        elif tool == "sdk":
            # Notify frontend about SDK page request
            try:
                await connection_manager.broadcast_to_user(
                    {
                        "event": "sdk_requested",
                        "timestamp": datetime.utcnow().isoformat(),
                        "source": "ai_chat",
                        "action": "view"
                    },
                    user_id=user_id
                )
            except Exception as ws_error:
                logger.warning(f"WebSocket failed: {ws_error}")
            
            result = {
                "status": "ok",
                "message": "Opening SDK Connect page...",
                "data": {"action": "view", "page": "/sdk-connect"}
            }
        
        # ===== DEFAULT (General Chat) =====
        else:
            # For general chat, don't return a message - let Response Agent handle it
            result = {"status": "chat", "data": action}
        
        return {"action_result": result}
        
    except Exception as e:
        logger.exception("Action agent error: %s", e)
        return {"action_result": {"status": "error", "message": str(e)}}


# ==== Node 3 – Response ====
def response_agent(state: WorkflowState):
    """
    Generate friendly response based on action results.
    If action was successful, acknowledge it directly without asking LLM.
    """
    action_result = state.get("action_result") or {}
    
    # If action was successful, use the message directly
    if action_result.get("status") == "ok" and action_result.get("message"):
        text = action_result["message"]
        return {"final_response": text, "messages": [AIMessage(content=text)]}
    
    # Otherwise, use LLM for general chat
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.6,
    )
    system = SystemMessage(
        content=(
            "You are AURA — a concise, helpful assistant. "
            "Use prior conversation context. "
            "Reply in 1-2 sentences, friendly tone."
        )
    )
    messages: List[BaseMessage] = state.get("messages", []) or []
    all_msgs = [system] + messages
    try:
        resp = llm.invoke(all_msgs)
        text = getattr(resp, "content", str(resp)).strip()
        return {"final_response": text, "messages": [AIMessage(content=text)]}
    except Exception as e:
        logger.exception("Response agent error: %s", e)
        fallback = "I'm here to help — tell me more."
        return {"final_response": fallback, "messages": [AIMessage(content=fallback)]}


# ==== Graph builder ====
def create_workflow():
    memory = MemorySaver()  # thread-scoped, in-RAM
    g = StateGraph(WorkflowState)
    g.add_node("planner", planner_agent)
    g.add_node("action", action_agent)
    g.add_node("response", response_agent)
    g.add_edge(START, "planner")
    g.add_edge("planner", "action")
    g.add_edge("action", "response")
    g.add_edge("response", END)
    return g.compile(checkpointer=memory)


# ==== Agent wrapper ====
class SimpleAuraAgent:
    def __init__(self):
        self.workflow = create_workflow()
        self.log = logging.getLogger("SimpleAuraAgent")

    async def chat(self, user_message: str, session_id: str, user_id: str) -> str:
        """
        Runs one user turn, maintaining short-term memory within the same process.
        Now includes user_id for database operations.
        """
        config = {"configurable": {"thread_id": session_id}}

        # --- Retrieve existing messages from memory ---
        existing_messages = []
        try:
            state = self.workflow.get_state(config)
            if state and hasattr(state, 'values') and 'messages' in state.values:
                existing_messages = state.values['messages']
                logger.info(f"Retrieved {len(existing_messages)} messages from memory")
        except Exception as e:
            logger.debug(f"No prior state: {e}")

        # prepare inputs
        inputs = {
            "messages": list(existing_messages) + [HumanMessage(content=user_message)],
            "user_input": user_message,
            "user_id": user_id,  # ✅ Pass user_id for database operations
            "plan": {},
            "action_result": {},
            "final_response": "",
        }

        out = await self.workflow.ainvoke(inputs, config=config)
        return out.get("final_response", "I'm here to help!")


# ==== Quick test (optional) ====
if __name__ == "__main__":
    import asyncio
    agent = SimpleAuraAgent()

    async def test():
        print(await agent.chat("My name is Anas", "demo"))
        print(await agent.chat("What is my name?", "demo"))
        print(await agent.chat("What did I just tell you about my name?", "demo"))

    asyncio.run(test())
