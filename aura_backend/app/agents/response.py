from typing import Dict, Any, Optional, List, Union
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
import json
import logging

from app.agents.base import BaseAgent, AgentContext, AgentOutput
from app.config import settings
from app.services.speech import speech_service, TTSRequest

class ResponseAgent(BaseAgent):
    """Response Agent that generates natural language responses based on action results"""
    
    def __init__(self, enable_tts: bool = True):
        super().__init__("Response")
        self.enable_tts = enable_tts
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.7,
            google_api_key=settings.GEMINI_API_KEY,
            max_output_tokens=1024,
            convert_system_message_to_human=True,
            timeout=15  # 15 second timeout
        )
        
        # Default voice settings
        self.default_voice = "en-US-Neural2-J"
        self.default_language = "en-US"
        
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are AURA's Response Agent. 
            Generate a friendly, concise response to the user based on the action result.
            
            GUIDELINES:
            - Be warm, helpful, and professional
            - Keep responses brief but informative (1-2 sentences)
            - If the action was successful, be positive and confirm what was done
            - If there was an error, be apologetic and suggest alternatives
            - For tasks/reminders, acknowledge them positively even if full automation isn't available yet
            - If authentication is needed, explain clearly what needs to be done
            
            RESPONSE FORMAT (JSON):
            {{
                "text": "Your response text here",
                "tts_text": "Optional text for TTS (more conversational)",
                "action": "optional_action_name",
                "data": {{}}
            }}"""),
            ("human", """
            USER REQUEST: {user_input}
            
            ACTION TAKEN: {action_taken}
            
            RESULT: {action_result}
            
            Now generate a response in the specified JSON format.""")
        ])
    
    async def _process(self, context: AgentContext) -> AgentContext:
        """Generate a natural language response based on the action result"""
        if 'action_result' not in context:
            raise ValueError("No action result available for response generation")
            
        action_result = context['action_result']
        
        # Format the prompt with action result
        try:
            messages = self.prompt.format_messages(
                user_input=context['input_text'],
                action_taken=context.get('plan', {}).get('intent', 'Unknown action'),
                action_result=action_result
            )
        except Exception as e:
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"Response Agent - Prompt formatting error: {str(e)}\n")
                f.write(f"action_result: {action_result}\n")
            raise
        
        # Generate response using Gemini (with retry and exponential backoff)
        import asyncio
        max_retries = 3
        response = None
        for attempt in range(max_retries):
            try:
                response = await self.llm.ainvoke(messages)
                if response and response.content.strip():  # Check if we got a non-empty response
                    break
                if attempt < max_retries - 1:
                    wait_time = (attempt + 1) * 1.0  # Exponential backoff: 1s, 2s, 3s
                    self.logger.warning(f"Empty response, retrying in {wait_time}s...")
                    await asyncio.sleep(wait_time)
            except Exception as e:
                if attempt < max_retries - 1:
                    wait_time = (attempt + 1) * 1.0
                    self.logger.warning(f"Gemini API attempt {attempt + 1} failed: {str(e)}, retrying in {wait_time}s...")
                    await asyncio.sleep(wait_time)
                else:
                    raise
        
        if not response or not response.content.strip():
            raise ValueError("Gemini API returned empty response after all retries")
        
        # Debug logging
        with open("d:/AI Lifehub/debug_agent.log", "a") as f:
            f.write(f"Response Agent - Raw Gemini output: {response.content}\n")
        
        try:
            # Parse the response as JSON
            response_data = self._parse_response(response.content)
            
            # Get text to speak (use 'say' field if available, otherwise use 'text')
            text_to_speak = response_data.get('say') or response_data.get('text')
            
            # If TTS is enabled and we have text to speak
            if self.enable_tts and text_to_speak:
                try:
                    # Get user preferences if available
                    user_prefs = context.get('metadata', {}).get('user_preferences', {})
                    tts_prefs = user_prefs.get('tts', {})
                    
                    # Generate TTS
                    tts_request = TTSRequest(
                        text=text_to_speak,
                        voice=tts_prefs.get('voice', self.default_voice),
                        language_code=tts_prefs.get('language', self.default_language),
                        speaking_rate=tts_prefs.get('speaking_rate', 1.0),
                        pitch=tts_prefs.get('pitch', 0.0),
                        volume_gain_db=tts_prefs.get('volume_gain_db', 0.0)
                    )
                    
                    tts_result = await speech_service.text_to_speech(tts_request)
                    
                    # Add audio URL to response
                    if tts_result and tts_result.audio_url:
                        response_data['audio_url'] = tts_result.audio_url
                        
                        # If this is being called from the SDK, we might want to push a notification
                        if context.get('metadata', {}).get('source') == 'sdk':
                            await self._notify_sdk(
                                context.get('user_id'),
                                context.get('session_id'),
                                response_data
                            )
                            
                except Exception as e:
                    self.logger.error(f"TTS generation failed: {str(e)}", exc_info=True)
                    # Don't fail the whole request if TTS fails
            
            context['response'] = response_data
            return context
            
        except Exception as e:
            self.logger.error(f"Failed to generate response: {str(e)}")
            self.logger.error(f"Raw LLM response: {response.content if 'response' in locals() else 'N/A'}")
            with open("d:/AI Lifehub/debug_agent.log", "a") as f:
                f.write(f"RESPONSE AGENT ERROR: {str(e)}\n")
                if 'response' in locals():
                    f.write(f"Raw LLM response: {response.content}\n")
            context['error'] = str(e)
            context['response'] = {
                'text': "I've processed your request, but encountered an issue generating a response. Please try again.",
                'tts_text': "I've processed your request, but had trouble responding. Please try again.",
                'status': 'error'
            }
            return context
    
    def _parse_response(self, raw_response: str) -> Dict[str, Any]:
        """Parse the raw LLM response into a structured format"""
        # Try to extract JSON if the response contains it
        try:
            import re
            import json
            
            # Clean the response and strip markdown code blocks
            cleaned = raw_response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            
            # Try to find JSON in the response
            json_match = re.search(r'\{(?:[^{}]|(?:\{[^{}]*\}))*\}', cleaned, re.DOTALL)
            
            if json_match:
                try:
                    # Try to parse the JSON
                    parsed = json.loads(json_match.group(0))
                    
                    # Ensure we have at least a 'text' or 'say' field
                    if not isinstance(parsed, dict):
                        return {'text': str(parsed), 'say': str(parsed)}
                        
                    if 'text' not in parsed and 'say' not in parsed:
                        parsed['text'] = json_match.group(0)
                        
                    return parsed
                except json.JSONDecodeError as e:
                    self.logger.warning(f"Failed to parse JSON response: {str(e)}")
            
            # If no valid JSON found, return as text
            return {
                'text': cleaned,
                'say': cleaned  # Default 'say' to the same as text if not specified
            }
            
        except Exception as e:
            self.logger.warning(f"Failed to parse response: {str(e)}")
            return {
                'text': raw_response.strip(),
                'say': raw_response.strip()
            }
    
    async def _notify_sdk(self, user_id: str, session_id: str, response_data: Dict[str, Any]) -> None:
        """Send a notification to the SDK about new TTS content"""
        if not user_id or not session_id or 'audio_url' not in response_data:
            return
            
        try:
            # In a real implementation, this would use your SDK notification service
            # This is a placeholder for the actual implementation
            notification = {
                'event': 'tts_ready',
                'user_id': user_id,
                'session_id': session_id,
                'audio_url': response_data['audio_url'],
                'text': response_data.get('say') or response_data.get('text', '')
            }
            
            # Here you would typically send this to a message queue or WebSocket
            # For example:
            # await sdk_notification_service.send(notification)
            
            self.logger.info(f"SDK notification prepared: {notification}")
            
        except Exception as e:
            self.logger.error(f"Failed to send SDK notification: {str(e)}", exc_info=True)
