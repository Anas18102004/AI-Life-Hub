from typing import Dict, Any, Optional
import json
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field, field_validator

from app.agents.base import BaseAgent, AgentContext, AgentOutput
from app.config import settings

class Plan(BaseModel):
    """Structured plan format for the planner agent"""
    intent: str = Field(..., description="The main intent/purpose of the user's request")
    tool: str = Field(..., description="The tool or service to use (tasks, calendar, notion, etc.)")
    action: Dict[str, Any] = Field(default_factory=dict, description="Action parameters specific to the tool")
    
    @field_validator('tool', mode='before')
    @classmethod
    def validate_tool(cls, v):
        # Handle None, null, or empty string
        if v in [None, 'null', 'None', '']:
            return 'none'
        return v
    
    @field_validator('action', mode='before')
    @classmethod
    def validate_action(cls, v):
        # Handle None, null, or string values
        if v in [None, 'null', 'None', '']:
            return {}
        if isinstance(v, str):
            return {}
        return v

class PlannerAgent(BaseAgent):
    """Planner Agent that interprets user input and generates structured plans"""
    
    def __init__(self):
        super().__init__("Planner")
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.4,
            google_api_key=settings.GEMINI_API_KEY,
            max_output_tokens=512,
            convert_system_message_to_human=True,
            timeout=15  # 15 second timeout
        )
        
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are AURA's Planner Agent. 
            Interpret the user's request and return a minimal JSON plan.
            Use the conversation history to understand context and references.
            
            RESPONSE FORMAT:
            {{
              "intent": "string",
              "tool": "string",
              "action": {{"param":"value"}}
            }}
            
            Available tools: tasks, calendar, notion, email, reminder, search, web_search
            
            Be concise and specific in your intent and action."""),
            ("human", """CONVERSATION HISTORY:
{context_snippet}

CURRENT USER REQUEST: {user_prompt}

Generate the JSON plan:""")
        ])
    
    async def _process(self, context: AgentContext) -> AgentContext:
        """Process the user input and generate a plan"""
        # Format the prompt with user input and context
        messages = self.prompt.format_messages(
            user_prompt=context['input_text'],
            context_snippet=context.get('metadata', {}).get('conversation_history', 'No previous context')
        )
        
        # Generate plan using Gemini (with retry and exponential backoff)
        import asyncio
        max_retries = 3
        response = None
        last_error = None
        
        for attempt in range(max_retries):
            try:
                self.logger.info(f"Calling Gemini API (attempt {attempt + 1}/{max_retries})...")
                response = await self.llm.ainvoke(messages)
                
                if response and response.content.strip():  # Check if we got a non-empty response
                    self.logger.info(f"Got response: {len(response.content)} chars")
                    break
                else:
                    self.logger.warning(f"Empty response received")
                    if attempt < max_retries - 1:
                        wait_time = (attempt + 1) * 1.0
                        self.logger.warning(f"Retrying in {wait_time}s...")
                        await asyncio.sleep(wait_time)
            except Exception as e:
                last_error = str(e)
                self.logger.error(f"Gemini API error: {str(e)}")
                if attempt < max_retries - 1:
                    wait_time = (attempt + 1) * 1.0
                    self.logger.warning(f"Retrying in {wait_time}s...")
                    await asyncio.sleep(wait_time)
                else:
                    raise
        
        if not response or not response.content.strip():
            error_msg = f"Gemini API returned empty response after all retries. Last error: {last_error}"
            self.logger.error(error_msg)
            raise ValueError(error_msg)
        
        try:
            # Strip markdown code blocks if present
            content = response.content.strip()
            if content.startswith("```json"):
                content = content[7:]  # Remove ```json
            if content.startswith("```"):
                content = content[3:]  # Remove ```
            if content.endswith("```"):
                content = content[:-3]  # Remove trailing ```
            content = content.strip()
            
            # Parse the response as JSON
            plan_data = json.loads(content)
            # Validate against our Plan model
            plan = Plan(**plan_data)
            context['plan'] = plan.dict()
            return context
        except json.JSONDecodeError as e:
            self.logger.error(f"JSON decode error: {str(e)}")
            self.logger.error(f"Raw response: {response.content}")
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"PLANNER JSON ERROR: {str(e)}\n")
                f.write(f"Raw response: {response.content}\n")
            raise ValueError("Failed to generate a valid plan. Please try again.")
        except ValueError as e:
            self.logger.error(f"Validation error: {str(e)}")
            self.logger.error(f"Raw response: {response.content}")
            self.logger.error(f"Parsed data: {plan_data}")
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"PLANNER VALIDATION ERROR: {str(e)}\n")
                f.write(f"Raw response: {response.content}\n")
                f.write(f"Parsed data: {plan_data}\n")
            raise ValueError("Failed to generate a valid plan. Please try again.")

    def get_websocket_update(self, status: str, message: str, plan: Optional[Dict] = None) -> Dict[str, Any]:
        """Generate WebSocket update with plan information"""
        update = super().get_websocket_update(status, message)
        if plan:
            update['plan'] = plan
        return update
