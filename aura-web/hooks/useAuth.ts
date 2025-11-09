/**
 * Authentication Hook
 * Manages user authentication state and operations
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api, { User, LoginCredentials, RegisterData, APIError } from '@/lib/api';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export function useAuth() {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  });

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = useCallback(async () => {
    // Check if we have a token first
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      });
      return;
    }
    
    try {
      const user = await api.auth.getCurrentUser();
      setAuthState({
        user,
        isLoading: false,
        isAuthenticated: true,
        error: null,
      });
    } catch (error) {
      // Clear invalid token
      localStorage.removeItem('auth_token');
      
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: 'Your session has expired. Please log in again.',
      });
    }
  }, [router]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const result = await api.auth.login(credentials);
      
      // If we have a user in the response, use it
      if (result.user) {
        setAuthState({
          user: result.user,
          isLoading: false,
          isAuthenticated: true,
          error: null,
        });
        return { success: true };
      }
      
      // If no user in response but we have a token, fetch the user
      if (result.access_token) {
        const user = await api.auth.getCurrentUser();
        
        setAuthState({
          user,
          isLoading: false,
          isAuthenticated: true,
          error: null,
        });
        
        return { success: true };
      }
      
      // If we get here, something unexpected happened
      throw new Error('Login successful but could not retrieve user information');
      
    } catch (error) {
      // Clear any existing token on error
      localStorage.removeItem('auth_token');
      document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      
      const errorMessage = error instanceof APIError 
        ? error.data?.detail || 'Login failed'
        : error instanceof Error 
          ? error.message
          : 'An unknown error occurred';
      
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        isAuthenticated: false,
        user: null
      }));
      
      return { success: false, error: errorMessage };
    }
  }, []);

  const register = useCallback(async (userData: RegisterData) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // 1. Register the user
      const user = await api.auth.register(userData);
      
      // 2. Automatically log in after successful registration
      const loginResponse = await api.auth.login({
        username: userData.email,  // or userData.username depending on your API
        password: userData.password,
      });
      
      // 3. Store the token from login
      if (loginResponse.access_token) {
        localStorage.setItem('auth_token', loginResponse.access_token);
      }
      
      // 4. Get the current user to verify authentication
      const currentUser = await api.auth.getCurrentUser();
      
      setAuthState({
        user: currentUser,
        isLoading: false,
        isAuthenticated: true,
        error: null,
      });
      
      return { success: true, user: currentUser };
      
    } catch (error) {
      // Clear any stored token on error
      localStorage.removeItem('auth_token');
      
      const errorMessage = error instanceof APIError 
        ? error.data?.detail || 'Registration failed'
        : 'Network error during registration';
      
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
        isAuthenticated: false,
        user: null
      }));
      
      return { success: false, error: errorMessage };
    }
  }, []);

  const logout = useCallback(() => {
    // Clear the token from localStorage
    localStorage.removeItem('auth_token');
    
    // Reset the auth state
    setAuthState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
    });
    
    // Call the API logout (if needed)
    api.auth.logout();
    
    // Redirect to login page
    router.push('/login');
  }, [router]);

  return {
    ...authState,
    login,
    register,
    logout,
    checkAuth,
  };
}
