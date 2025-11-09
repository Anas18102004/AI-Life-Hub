/**
 * Settings Hook with WebSocket support
 */

import { useState, useEffect, useRef } from 'react';

export function useSettings(userId?: string) {
  const [updatedSetting, setUpdatedSetting] = useState<{ key: string; value: string } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!userId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);
      
      ws.onopen = () => {
        console.log('Settings WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Settings WebSocket message:', data);
          
          // Handle settings-specific events
          if (data.event === 'settings_updated' && data.source === 'ai_chat') {
            console.log('AI updated setting:', data.key, data.value);
            setUpdatedSetting({ key: data.key, value: data.value });
            
            // Reset after 3 seconds
            setTimeout(() => {
              setUpdatedSetting(null);
            }, 3000);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onerror = (error) => {
        console.error('Settings WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('Settings WebSocket disconnected');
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
    updatedSetting,
  };
}
