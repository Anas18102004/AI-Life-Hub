/**
 * Integrations Hook with WebSocket support
 */

import { useState, useEffect, useRef } from 'react';

export function useIntegrations(userId?: string) {
  const [requestedProvider, setRequestedProvider] = useState<string | null>(null);
  const [requestedAction, setRequestedAction] = useState<'connect' | 'view' | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!userId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);
      
      ws.onopen = () => {
        console.log('Integrations WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Integrations WebSocket message:', data);
          
          // Handle integration-specific events
          if (data.event === 'integration_requested' && data.source === 'ai_chat') {
            console.log('AI requested integration:', data.provider, data.action);
            setRequestedProvider(data.provider || null);
            setRequestedAction(data.action || 'view');
            
            // Reset after 5 seconds
            setTimeout(() => {
              setRequestedProvider(null);
              setRequestedAction(null);
            }, 5000);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onerror = (error) => {
        console.error('Integrations WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('Integrations WebSocket disconnected');
      };
      
      wsRef.current = ws;
      
      return () => {
        ws.close();
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
    }
  }, [userId]);

  return {
    requestedProvider,
    requestedAction,
  };
}
