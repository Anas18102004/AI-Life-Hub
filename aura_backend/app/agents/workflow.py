from typing import Dict, Any, Optional, TypedDict, List, Annotated, Sequence
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages

from .base import AgentContext, BaseAgent
from .planner import PlannerAgent
from .action import ActionAgent
from .response import ResponseAgent

class WorkflowState(TypedDict):
    """State for the LangGraph workflow"""
    # Input from the user
    input_text: str
    user_id: str
    session_id: str
    
    # Context and state
    context: Dict[str, Any]
    metadata: Dict[str, Any]
    
    # Agent outputs
    plan: Optional[Dict[str, Any]]
    action_result: Optional[Dict[str, Any]]
    response: Optional[Dict[str, Any]]
    
    # WebSocket connection for streaming updates
    websocket: Optional[Any] = None
    
    # Error handling
    error: Optional[str] = None

class AuraWorkflow:
    """Orchestrates the Planner → Action → Response workflow using LangGraph"""
    
    def __init__(self, enable_tts: bool = True):
        self.planner = PlannerAgent()
        self.action = ActionAgent()
        self.response = ResponseAgent(enable_tts=enable_tts)
        self.workflow = self._create_workflow()
    
    def _create_workflow(self):
        """Create the LangGraph workflow"""
        # Define the graph
        workflow = StateGraph(WorkflowState)
        
        # Add nodes
        workflow.add_node("planner", self._run_planner)
        workflow.add_node("action", self._run_action)
        workflow.add_node("response", self._run_response)
        
        # Define the edges
        workflow.add_edge("planner", "action")
        workflow.add_edge("action", "response")
        workflow.add_edge("response", END)
        
        # Set the entry point
        workflow.set_entry_point("planner")
        
        # Compile the workflow
        return workflow.compile()
    
    async def _run_planner(self, state: WorkflowState) -> WorkflowState:
        """Run the planner agent and update state"""
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Starting planner for input: {state['input_text'][:50]}...")
        
        await self._send_update(state, "planner", "planning", "Analyzing your request...")
        
        try:
            context = {
                'input_text': state['input_text'],
                'user_id': state['user_id'],
                'session_id': state['session_id'],
                'metadata': state.get('metadata', {})
            }
            
            # Run the planner
            logger.info("Calling planner.process...")
            result = await self.planner.process(context)
            logger.info(f"Planner result: {result}")
            state['plan'] = result.get('plan')
            
            # Write to debug file
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"Planner result: {result}\n")
                f.write(f"Plan extracted: {state.get('plan')}\n")
            
            await self._send_update(
                state, 
                "planner", 
                "planning_complete", 
                f"Plan created: {state['plan'].get('intent', 'Unknown') if state.get('plan') else 'No plan'}"
            )
            
        except Exception as e:
            state['error'] = f"Planner error: {str(e)}"
            logger.error(f"Planner error: {str(e)}", exc_info=True)
            
        return state
    
    async def _run_action(self, state: WorkflowState) -> WorkflowState:
        """Run the action agent and update state"""
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Starting action agent. Plan: {state.get('plan')}")
        
        if 'plan' not in state or not state['plan']:
            error_msg = "No plan available for execution"
            state['error'] = error_msg
            logger.error(error_msg)
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"ACTION ERROR: {error_msg}\n")
                f.write(f"State keys: {list(state.keys())}\n")
            return state
            
        await self._send_update(
            state, 
            "action", 
            "acting", 
            f"Executing: {state['plan'].get('intent', 'action')}"
        )
        
        try:
            context = {
                'input_text': state['input_text'],
                'user_id': state['user_id'],
                'session_id': state['session_id'],
                'plan': state['plan'],
                'metadata': state.get('metadata', {})
            }
            
            # Run the action
            logger.info(f"Calling action.process with plan: {state['plan']}")
            result = await self.action.process(context)
            logger.info(f"Action result: {result}")
            state['action_result'] = result.get('action_result')
            
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"Action result: {result}\n")
                f.write(f"Action result extracted: {state.get('action_result')}\n")
            
            if state['action_result'].get('status') == 'requires_auth':
                await self._send_update(
                    state,
                    "action",
                    "auth_required",
                    "Authentication required to complete this action",
                    {"auth_url": state['action_result'].get('auth_url')}
                )
            else:
                await self._send_update(
                    state,
                    "action",
                    "action_complete",
                    "Action completed successfully"
                )
                
        except Exception as e:
            state['error'] = f"Action error: {str(e)}"
            self.action.logger.error(f"Action error: {str(e)}", exc_info=True)
            
        return state
    
    async def _run_response(self, state: WorkflowState) -> WorkflowState:
        """Run the response agent and update state"""
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Starting response agent. Action result: {state.get('action_result')}")
        
        if 'action_result' not in state:
            error_msg = "No action result available for response generation"
            state['error'] = error_msg
            logger.error(error_msg)
            return state
            
        await self._send_update(state, "response", "generating", "Generating response...")
        
        try:
            context = {
                'input_text': state['input_text'],
                'user_id': state['user_id'],
                'session_id': state['session_id'],
                'plan': state.get('plan', {}),
                'action_result': state['action_result'],
                'metadata': state.get('metadata', {})
            }
            
            # Generate the response
            logger.info(f"Calling response.process with action_result: {state['action_result']}")
            result = await self.response.process(context)
            logger.info(f"Response result: {result}")
            state['response'] = result.get('response', {})
            
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"Response agent result: {result}\n")
                f.write(f"Response extracted: {state.get('response')}\n")
            
            await self._send_update(
                state,
                "response",
                "complete",
                "Response generated",
                {"response": state['response']}
            )
            
        except Exception as e:
            state['error'] = f"Response error: {str(e)}"
            self.response.logger.error(f"Response error: {str(e)}", exc_info=True)
            
        return state
    
    async def _send_update(
        self, 
        state: WorkflowState, 
        node: str, 
        status: str, 
        message: str, 
        data: Optional[Dict] = None
    ) -> None:
        """Send update to WebSocket if available"""
        if not state.get('websocket'):
            return
            
        update = {
            'event': 'agent.update',
            'node': node,
            'status': status,
            'message': message,
            'timestamp': self._get_timestamp()
        }
        
        if data:
            update['data'] = data
            
        try:
            await state['websocket'].send_json(update)
        except Exception as e:
            self.planner.logger.error(f"Failed to send WebSocket update: {str(e)}")
    
    def _get_timestamp(self) -> str:
        """Get current timestamp in ISO format"""
        from datetime import datetime
        return datetime.utcnow().isoformat() + 'Z'
    
    async def run(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Run the workflow with the given input"""
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Workflow.run called with input: {input_data.get('input_text', '')[:50]}...")
        
        try:
            # Initialize state
            state = {
                'input_text': input_data.get('input_text', ''),
                'user_id': input_data.get('user_id', 'anonymous'),
                'session_id': input_data.get('session_id', self._generate_session_id()),
                'context': input_data.get('context', {}),
                'metadata': input_data.get('metadata', {}),
                'websocket': input_data.get('websocket')
            }
            
            logger.info("Invoking workflow graph...")
            # Run the workflow
            result = await self.workflow.ainvoke(state)
            logger.info(f"Workflow graph completed. Result keys: {result.keys()}")
            
            # Prepare the final response
            response = {
                'status': 'success' if not result.get('error') else 'error',
                'session_id': result['session_id'],
                'response': result.get('response', {}),
                'metadata': {
                    'plan': result.get('plan'),
                    'action_result': result.get('action_result'),
                    'timestamp': self._get_timestamp()
                }
            }
            
            if 'error' in result:
                response['error'] = result['error']
                
            return response
            
        except Exception as e:
            return {
                'status': 'error',
                'error': f"Workflow execution failed: {str(e)}",
                'session_id': input_data.get('session_id', self._generate_session_id())
            }
    
    def _generate_session_id(self) -> str:
        """Generate a unique session ID"""
        import uuid
        return f"sess_{uuid.uuid4().hex}"
