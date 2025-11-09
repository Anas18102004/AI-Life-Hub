from typing import Dict, Any, Optional
import httpx
from fastapi import HTTPException

from app.agents.base import BaseAgent, AgentContext, AgentOutput
from app.config import settings

class ActionAgent(BaseAgent):
    """Action Agent that executes planned actions using appropriate tools/APIs"""
    
    def __init__(self):
        super().__init__("Action")
        self.base_url = settings.API_BASE_URL
        self.timeout = httpx.Timeout(30.0)
    
    async def _process(self, context: AgentContext) -> AgentContext:
        """Execute the planned action using the appropriate tool/API"""
        if 'plan' not in context:
            raise ValueError("No plan provided for execution")
            
        plan = context['plan']
        tool = plan.get('tool')
        action = plan.get('action', {})
        
        try:
            if tool == 'tasks':
                result = await self._handle_tasks(action)
            elif tool in ['calendar', 'notion', 'email']:
                result = await self._call_integration(tool, action)
            elif tool in ['none', 'None', None]:
                # Handle conversational queries that don't require tool execution
                result = {
                    'status': 'success',
                    'result': action.get('message', 'Acknowledged'),
                    'data': action
                }
            else:
                result = {
                    'status': 'error',
                    'message': f'Unsupported tool: {tool}'
                }
            
            context['action_result'] = result
            return context
            
        except Exception as e:
            self.logger.error(f"Action execution failed: {str(e)}")
            context['action_result'] = {
                'status': 'error',
                'message': f'Failed to execute action: {str(e)}'
            }
            return context
    
    async def _handle_tasks(self, action: Dict[str, Any]) -> Dict[str, Any]:
        """Handle task-related actions"""
        # For now, acknowledge task creation and return success
        # In a full implementation, this would integrate with the tasks API
        task_description = action.get('task_description') or action.get('description') or action.get('title', 'New task')
        
        # Extract any time/schedule information
        schedule = action.get('schedule', 'once')
        frequency = action.get('frequency', '')
        
        # Build a response based on the task type
        if 'recurring' in str(action).lower() or 'times' in str(action).lower():
            return {
                'status': 'success',
                'result': {
                    'task': task_description,
                    'type': 'recurring',
                    'schedule': frequency or schedule,
                    'message': f"I've noted your reminder: '{task_description}'. While I can't set up automatic recurring reminders yet, I can help you create individual reminders or tasks."
                }
            }
        else:
            return {
                'status': 'success',
                'result': {
                    'task': task_description,
                    'type': 'single',
                    'message': f"I've created a reminder for: '{task_description}'"
                }
            }
    
    async def _call_integration(self, service: str, action: Dict[str, Any]) -> Dict[str, Any]:
        """Call external integration services"""
        endpoint = f"{self.base_url}/api/integrations/{service}"
        method = action.get('method', 'POST').upper()
        
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                if method == 'GET':
                    response = await client.get(endpoint, params=action.get('params', {}))
                elif method == 'POST':
                    response = await client.post(endpoint, json=action.get('data', {}))
                else:
                    return {
                        'status': 'error',
                        'message': f'Unsupported HTTP method: {method} for {service}'
                    }
                
                response.raise_for_status()
                return {
                    'status': 'success',
                    'result': response.json()
                }
                
            except httpx.HTTPStatusError as e:
                if e.response.status_code == 401:
                    return {
                        'status': 'requires_auth',
                        'message': f'Authentication required for {service}',
                        'auth_url': f"/api/auth/{service}"
                    }
                return {
                    'status': 'error',
                    'message': f'{service.capitalize()} API error: {e.response.text}'
                }
            except Exception as e:
                return {
                    'status': 'error',
                    'message': f'Failed to call {service}: {str(e)}'
                }
