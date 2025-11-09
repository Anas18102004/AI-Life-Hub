/**
 * Insights Hook with WebSocket support
 */

import { useState, useEffect, useRef } from 'react';

export function useInsights(userId?: string) {
  const [shouldRefresh, setShouldRefresh] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!userId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);
      
      ws.onopen = () => {
        console.log('Insights WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Insights WebSocket message:', data);
          
          // Handle insights-specific events
          if (data.event === 'insights_requested' && data.source === 'ai_chat') {
            console.log('AI requested insights refresh');
            setShouldRefresh(true);
            // Reset after triggering refresh
            setTimeout(() => setShouldRefresh(false), 100);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onerror = (error) => {
        console.error('Insights WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('Insights WebSocket disconnected');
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
    shouldRefresh,
  };
}
