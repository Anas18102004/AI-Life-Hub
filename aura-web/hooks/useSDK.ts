import { useState, useEffect, useCallback, useRef } from 'react';
import api from '@/lib/api';

export interface Device {
  id: string;
  device_id: string;
  name: string;
  type: 'phone' | 'laptop' | 'tablet' | 'watch' | 'web';
  platform: string;
  status: 'online' | 'offline' | 'reconnecting';
  lastSync: string;
  last_seen?: string;
  connectionStrength: number;
  sdk_version?: string;
  capabilities?: string[];
}

export interface SDKEvent {
  event_type: string;
  device_id?: string;
  session_id?: string;
  payload?: any;
  timestamp: string;
  message?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

export function useSDK(userId?: string) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const wsRef = useRef<WebSocket | null>(null);
  const deviceId = useRef(`web-${Date.now()}`);

  // Add log entry
  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const logEntry: LogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toLocaleTimeString(),
      message,
      type,
    };
    setLogs(prev => [...prev.slice(-49), logEntry]); // Keep last 50 logs
  }, []);

  // Connect to WebSocket
  const connectWebSocket = useCallback(() => {
    if (!userId || wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = api.sdk.createWebSocket(userId, deviceId.current);
      
      ws.onopen = () => {
        setIsConnected(true);
        addLog('Connected to AURA SDK', 'success');
      };

      ws.onmessage = (event) => {
        try {
          const data: SDKEvent = JSON.parse(event.data);
          
          // Handle different event types
          switch (data.event_type) {
            case 'device.registered':
              addLog(`Device registered: ${data.device_id}`, 'success');
              // Refresh devices list
              break;
            
            case 'device.unregistered':
              addLog(`Device unregistered: ${data.device_id}`, 'info');
              break;
            
            case 'session.updated':
              addLog(`Session synced: ${data.session_id}`, 'info');
              break;
            
            case 'wake_word.detected':
              addLog(`Wake word detected on ${data.device_id}`, 'success');
              break;
            
            case 'button.pressed':
              addLog(`Button pressed on ${data.device_id}`, 'info');
              break;
            
            case 'push_notification':
              addLog(`Push notification: ${data.message || 'Received'}`, 'info');
              break;
            
            case 'ping':
              // Respond to ping
              ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
              break;
            
            case 'sdk_requested':
              // AI requested SDK page view
              if (data.payload?.source === 'ai_chat') {
                addLog('AI opened SDK Connect page', 'success');
              }
              break;
            
            default:
              addLog(`Event: ${data.event_type}`, 'info');
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        addLog('WebSocket connection error', 'error');
        setIsConnected(false);
      };

      ws.onclose = () => {
        setIsConnected(false);
        addLog('Disconnected from AURA SDK', 'warning');
        
        // Attempt to reconnect after 3 seconds
        setTimeout(() => {
          if (userId) {
            addLog('Attempting to reconnect...', 'info');
            connectWebSocket();
          }
        }, 3000);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      addLog('Failed to connect to SDK', 'error');
    }
  }, [userId, addLog]);

  // Disconnect WebSocket
  const disconnectWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  // Send push notification
  const sendPushNotification = useCallback(async (
    deviceId: string,
    title: string,
    body: string,
    data?: any
  ) => {
    try {
      await api.sdk.sendPush({
        device_id: deviceId,
        title,
        body,
        data,
      });
      addLog(`Push sent to ${deviceId}`, 'success');
    } catch (error: any) {
      console.error('Failed to send push:', error);
      addLog(`Failed to send push: ${error.message}`, 'error');
    }
  }, [addLog]);

  // Sync to mobile device
  const syncToDevice = useCallback(async (targetDeviceId: string, data: any) => {
    try {
      // Send sync event via WebSocket
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          event_type: 'session.sync',
          device_id: deviceId.current,
          target_device_id: targetDeviceId,
          data,
          timestamp: new Date().toISOString(),
        }));
        addLog(`Synced to ${targetDeviceId}`, 'success');
      } else {
        addLog('Not connected to SDK', 'error');
      }
    } catch (error: any) {
      console.error('Failed to sync:', error);
      addLog(`Sync failed: ${error.message}`, 'error');
    }
  }, [addLog]);

  // Initialize mock devices for demonstration
  useEffect(() => {
    // Add web client as a device
    const webDevice: Device = {
      id: deviceId.current,
      device_id: deviceId.current,
      name: 'Web Browser',
      type: 'web',
      platform: 'web',
      status: isConnected ? 'online' : 'offline',
      lastSync: 'Just now',
      connectionStrength: isConnected ? 95 : 0,
      sdk_version: '1.0.0',
      capabilities: ['websocket', 'push'],
    };

    // Mock mobile devices (in production, these would come from the backend)
    const mockDevices: Device[] = [
      {
        id: 'device-ios-1',
        device_id: 'device-ios-1',
        name: 'iPhone 13 Pro',
        type: 'phone',
        platform: 'ios',
        status: 'offline',
        lastSync: '5 min ago',
        connectionStrength: 0,
        sdk_version: '0.15.2',
        capabilities: ['wake_word', 'voice', 'push'],
      },
      {
        id: 'device-android-1',
        device_id: 'device-android-1',
        name: 'Samsung Galaxy S21',
        type: 'phone',
        platform: 'android',
        status: 'offline',
        lastSync: '10 min ago',
        connectionStrength: 0,
        sdk_version: '0.1.0',
        capabilities: ['wake_word', 'voice', 'push'],
      },
    ];

    setDevices([webDevice, ...mockDevices]);
    setIsLoading(false);
  }, [isConnected]);

  // Connect on mount
  useEffect(() => {
    if (userId) {
      connectWebSocket();
      addLog('SDK Initialized', 'info');
    }

    return () => {
      disconnectWebSocket();
    };
  }, [userId, connectWebSocket, disconnectWebSocket, addLog]);

  return {
    devices,
    logs,
    isConnected,
    isLoading,
    addLog,
    sendPushNotification,
    syncToDevice,
    connectWebSocket,
    disconnectWebSocket,
  };
}
