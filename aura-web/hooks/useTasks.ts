/**
 * Tasks Hook
 * Manages task operations and WebSocket updates
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import api, { Task } from '@/lib/api';

interface TasksState {
  today: Task[];
  upcoming: Task[];
  completed: Task[];
}

export function useTasks(userId?: string) {
  const [tasks, setTasks] = useState<TasksState>({
    today: [],
    upcoming: [],
    completed: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await api.tasks.getTasks();
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize WebSocket connection for real-time updates
  useEffect(() => {
    if (userId) {
      try {
        // Use the general WebSocket endpoint where backend sends events
        const token = localStorage.getItem('auth_token');
        if (!token) return;
        
        const wsUrl = 'ws://localhost:8000';
        const ws = new WebSocket(`${wsUrl}/ws/${userId}`);
        
        ws.onopen = () => {
          console.log('✅ Tasks WebSocket connected to /ws/' + userId);
        };
        
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log('📨 WebSocket message received:', data);
            handleWebSocketMessage(data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };
        
        ws.onerror = (error) => {
          console.error('❌ Tasks WebSocket error:', error);
        };
        
        ws.onclose = () => {
          console.log('🔌 Tasks WebSocket disconnected');
        };
        
        wsRef.current = ws;
        
        return () => {
          ws.close();
        };
      } catch (error) {
        console.error('Error creating WebSocket:', error);
      }
    }
  }, [userId]);

  // Load tasks on mount
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleWebSocketMessage = (data: any) => {
    console.log('📋 Task update received:', data);
    
    // Handle different event types
    switch (data.event) {
      case 'task_created':
      case 'task_updated':
      case 'task_deleted':
      case 'task_completed':
      case 'tasks_planned':  // Handle AI planner creating multiple tasks
        console.log('🔄 Refreshing tasks...');
        // Refresh tasks when changes occur
        fetchTasks();
        break;
      default:
        console.log('ℹ️ Unknown event type:', data.event);
    }
  };

  const createTask = useCallback(async (taskData: Partial<Task>) => {
    try {
      const newTask = await api.tasks.createTask(taskData);
      // Optimistically update local state
      setTasks(prev => ({
        ...prev,
        upcoming: [...prev.upcoming, newTask],
      }));
      return { success: true, task: newTask };
    } catch (err) {
      console.error('Error creating task:', err);
      return { success: false, error: 'Failed to create task' };
    }
  }, []);

  const updateTask = useCallback(async (taskId: string, taskData: Partial<Task>) => {
    try {
      const updatedTask = await api.tasks.updateTask(taskId, taskData);
      // Update local state
      setTasks(prev => {
        const updateInList = (list: Task[]) =>
          list.map(t => t.id === taskId ? updatedTask : t);
        
        return {
          today: updateInList(prev.today),
          upcoming: updateInList(prev.upcoming),
          completed: updateInList(prev.completed),
        };
      });
      return { success: true, task: updatedTask };
    } catch (err) {
      console.error('Error updating task:', err);
      return { success: false, error: 'Failed to update task' };
    }
  }, []);

  const deleteTask = useCallback(async (taskId: string) => {
    try {
      await api.tasks.deleteTask(taskId);
      // Remove from local state
      setTasks(prev => {
        const removeFromList = (list: Task[]) =>
          list.filter(t => t.id !== taskId);
        
        return {
          today: removeFromList(prev.today),
          upcoming: removeFromList(prev.upcoming),
          completed: removeFromList(prev.completed),
        };
      });
      return { success: true };
    } catch (err) {
      console.error('Error deleting task:', err);
      return { success: false, error: 'Failed to delete task' };
    }
  }, []);

  const toggleTaskComplete = useCallback(async (taskId: string) => {
    // Find the task
    const allTasks = [...tasks.today, ...tasks.upcoming, ...tasks.completed];
    const task = allTasks.find(t => t.id === taskId);
    
    if (!task) return { success: false, error: 'Task not found' };
    
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    return updateTask(taskId, { status: newStatus });
  }, [tasks, updateTask]);

  const createTaskByVoice = useCallback(async (audioFile: File) => {
    try {
      const newTask = await api.tasks.createTaskByVoice(audioFile);
      // Optimistically update local state
      setTasks(prev => ({
        ...prev,
        upcoming: [...prev.upcoming, newTask],
      }));
      return { success: true, task: newTask };
    } catch (err) {
      console.error('Error creating task by voice:', err);
      return { success: false, error: 'Failed to create task from voice' };
    }
  }, []);

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    createTaskByVoice,
  };
}
