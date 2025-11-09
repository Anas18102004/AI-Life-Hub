/**
 * Agent Hook
 * Manages AURA agent interactions and WebSocket connections
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api, { AgentRequest, AgentResponse, APIError, getAuthToken } from '@/lib/api';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: string;
  isTyping?: boolean;
  isSynced?: boolean;
  isError?: boolean;
  actionData?: {
    page?: string;
    action?: string;
  };
}

interface UseAgentOptions {
  onAuthRequired?: () => void;
  onError?: (error: Error) => void;
}

export function useAgent(options: UseAgentOptions = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);
  const pingInterval = useRef<NodeJS.Timeout | null>(null);

  // Handle WebSocket messages
  const handleWebSocketMessage = useCallback((data: any) => {
    if (data.type === 'agent_update') {
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        
        if (lastMessage && !lastMessage.isUser && lastMessage.isTyping) {
          lastMessage.text = data.text || lastMessage.text;
          lastMessage.isTyping = false;
          lastMessage.isSynced = true;
        } else if (data.text) {
          newMessages.push({
            id: Date.now(),
            text: data.text,
            isUser: false,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSynced: true
          });
        }
        
        return newMessages;
      });
    }
  }, []);

  // Initialize WebSocket connection
  const connectWebSocket = useCallback((sessionId: string) => {
    // Check authentication first
    const token = getAuthToken();
    if (!token) {
      console.warn('No authentication token found. Cannot connect WebSocket.');
      if (options.onAuthRequired) {
        options.onAuthRequired();
      }
      return null;
    }

    if (wsRef.current) {
      wsRef.current.close();
    }

    try {
      const ws = api.agent.createWebSocket(sessionId);
      
      ws.onopen = () => {
        console.log('Agent WebSocket connected');
        setIsConnected(true);
        reconnectAttempts.current = 0;
        
        if (pingInterval.current) {
          clearInterval(pingInterval.current);
        }
        
        pingInterval.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
          }
        }, 30000);
      };
      
      ws.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          handleWebSocketMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onerror = (error: Event) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };
      
      ws.onclose = (event: CloseEvent) => {
        console.log(`WebSocket closed: ${event.code} ${event.reason}`);
        setIsConnected(false);
        
        if (pingInterval.current) {
          clearInterval(pingInterval.current);
          pingInterval.current = null;
        }
        
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          reconnectAttempts.current++;
          
          console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts.current}/${maxReconnectAttempts})`);
          
          reconnectTimeout.current = setTimeout(() => {
            if (sessionId) {
              connectWebSocket(sessionId);
            }
          }, delay);
        }
      };
      
      wsRef.current = ws;
      return ws;
      
    } catch (error) {
      console.error('Error creating WebSocket:', error);
      return null;
    }
  }, [handleWebSocketMessage]);

  // Clean up WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (pingInterval.current) {
        clearInterval(pingInterval.current);
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
    };
  }, []);

  // Connect WebSocket when session ID changes
  useEffect(() => {
    if (sessionId) {
      connectWebSocket(sessionId);
    } else if (messages.length > 0) {
      const newSessionId = `sess_${Date.now()}`;
      setSessionId(newSessionId);
      connectWebSocket(newSessionId);
    }
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [sessionId, connectWebSocket, messages.length]);

  const sendMessage = useCallback(async (text: string, context?: Record<string, any>) => {
    if (!text.trim() || isProcessing) return null;

    // Check authentication first
    const token = getAuthToken();
    if (!token) {
      const error = new Error('No authentication token found. Please log in again.');
      if (options.onAuthRequired) {
        options.onAuthRequired();
      }
      if (options.onError) {
        options.onError(error);
      }
      throw error;
    }

    const typingMessageId = Date.now() + 1;
    
    const userMessage: Message = {
      id: Date.now(),
      text,
      isUser: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    
    const typingMessage: Message = {
      id: typingMessageId,
      text: '...',
      isUser: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isTyping: true,
      isSynced: false
    };
    
    setMessages(prev => [...prev, userMessage, typingMessage]);
    setIsProcessing(true);

    try {

      const request: AgentRequest = {
        prompt: text,
        context,
        session_id: sessionId || undefined,
      };

      const response: AgentResponse = await api.agent.ask(request);
      
      if (!sessionId && response.session_id) {
        setSessionId(response.session_id);
      }
      
      setMessages(prev => {
        return prev.map(msg => {
          if (msg.id === typingMessageId) {
            // Extract action data from response
            const actionData = response.response?.data ? {
              page: response.response.data.page,
              action: response.response.data.action
            } : undefined;
            
            return {
              ...msg,
              text: response.message || response.response?.text || 'I processed your request.',
              isTyping: false,
              isSynced: true,
              actionData
            };
          }
          return msg;
        });
      });
      
      return response;
      
    } catch (error: any) {
      console.error('Error sending message:', error);
      
      let errorMessage = 'Sorry, I encountered an error processing your request. Please try again.';
      
      if (error instanceof APIError && error.status === 401) {
        errorMessage = 'Your session has expired. Please log in again.';
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
      
      setMessages(prev => {
        return prev.map(msg => {
          if (msg.id === typingMessageId) {
            return {
              ...msg,
              text: errorMessage,
              isTyping: false,
              isSynced: true,
              isError: true
            };
          }
          return msg;
        });
      });
      
      throw error;
      
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, sessionId]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setSessionId(null);
  }, []);

  return {
    messages,
    isProcessing,
    sessionId,
    isConnected,
    sendMessage,
    clearMessages,
  };
}