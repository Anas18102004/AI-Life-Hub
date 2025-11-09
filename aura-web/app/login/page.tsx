'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';

// Icons
import { Mail, Lock, Eye, EyeOff, Mic, Check, Sparkles } from 'lucide-react';

// Components
import AuraOrb from '@/components/AuraOrb';

type FormMode = 'login' | 'register';

export default function LoginPage() {
  const [mode, setMode] = useState<FormMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [orbState, setOrbState] = useState<'idle' | 'listening' | 'processing' | 'success'>('idle');
  
  const router = useRouter();
  const { theme } = useTheme();
  const { login, register, isAuthenticated } = useAuth();
  const [error, setError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsProcessing(true);
    setOrbState('processing');
    
    try {
      let result;
      if (mode === 'login') {
        result = await login({ username: email, password });
      } else {
        result = await register({ 
          username: email.split('@')[0], 
          email, 
          password,
          full_name: '' 
        });
      }
      
      if (result.success) {
        setOrbState('success');
        setShowSuccess(true);
        
        // Redirect after success
        setTimeout(() => {
          router.push('/dashboard');
        }, 1000);
      } else {
        setError(result.error || 'Authentication failed');
        setOrbState('idle');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setOrbState('idle');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle test user login
  const handleTestUser = async () => {
    setIsProcessing(true);
    setOrbState('processing');
    setError('');
    
    const result = await login({ 
      username: 'test@aura.ai', 
      password: 'testpassword123' 
    });
    
    if (result.success) {
      setOrbState('success');
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } else {
      setError(result.error || 'Test user login failed');
      setOrbState('idle');
      setIsProcessing(false);
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Toggle voice input
  const toggleVoiceInput = () => {
    if (!isListening) {
      setOrbState('listening');
      // In a real app, this would initialize the Web Speech API
      // For now, we'll just simulate it
      setTimeout(() => {
        // Simulate voice recognition result
        setEmail('test@aura.ai');
        setOrbState('idle');
      }, 2000);
    } else {
      setOrbState('idle');
    }
    
    setIsListening(!isListening);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-[#0E1217] to-[#101820]' : 'bg-gradient-to-br from-[#F8FAFC] to-[#E8F0FF]'}`}>
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      {/* Aura Orb */}
      <motion.div 
        className="relative z-10 mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <AuraOrb state={orbState} />
      </motion.div>

      {/* Welcome Text */}
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
          Welcome to AURA
        </h1>
        <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
          Your AI Life Companion
        </p>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-sm"
          >
            {error}
          </motion.div>
        )}
      </motion.div>

      {/* Auth Form */}
      <motion.div 
        className={`w-full max-w-md relative z-10 ${theme === 'dark' ? 'bg-white/5' : 'bg-white/80'} backdrop-blur-xl rounded-3xl p-8 shadow-2xl border ${theme === 'dark' ? 'border-white/10' : 'border-gray-100'}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, type: 'spring', stiffness: 100, damping: 10 }}
        whileHover={{ 
          boxShadow: theme === 'dark' 
            ? '0 0 30px rgba(0, 255, 240, 0.1)' 
            : '0 0 30px rgba(0, 198, 180, 0.1)'
        }}
      >
        {/* Tabs */}
        <div className="flex mb-8 border-b border-white/10">
          <button
            className={`flex-1 py-3 font-medium text-center relative ${mode === 'login' ? 'text-cyan-400' : theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}
            onClick={() => setMode('login')}
          >
            Login
            {mode === 'login' && (
              <motion.div 
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500"
                layoutId="tabIndicator"
              />
            )}
          </button>
          <button
            className={`flex-1 py-3 font-medium text-center relative ${mode === 'register' ? 'text-cyan-400' : theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}
            onClick={() => setMode('register')}
          >
            Register
            {mode === 'register' && (
              <motion.div 
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500"
                layoutId="tabIndicator"
              />
            )}
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className={`h-5 w-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`block w-full pl-10 pr-12 py-3 ${theme === 'dark' ? 'bg-white/5' : 'bg-white/50'} rounded-xl border ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'} focus:ring-2 focus:ring-cyan-400/50 focus:outline-none transition-all duration-200`}
                placeholder="Email address"
                required
              />
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`absolute inset-y-0 right-0 pr-3 flex items-center ${isListening ? 'text-cyan-400' : theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'} transition-colors`}
              >
                <Mic className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Password Field */}
          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className={`h-5 w-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`block w-full pl-10 pr-12 py-3 ${theme === 'dark' ? 'bg-white/5' : 'bg-white/50'} rounded-xl border ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'} focus:ring-2 focus:ring-cyan-400/50 focus:outline-none transition-all duration-200`}
                placeholder="Password"
                required
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password (Register only) */}
          {mode === 'register' && (
            <div className="mb-8">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className={`h-5 w-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`block w-full pl-10 pr-12 py-3 ${theme === 'dark' ? 'bg-white/5' : 'bg-white/50'} rounded-xl border ${theme === 'dark' ? 'border-white/10' : 'border-gray-200'} focus:ring-2 focus:ring-cyan-400/50 focus:outline-none transition-all duration-200`}
                  placeholder="Confirm Password"
                  required={mode === 'register'}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <motion.button
            type="submit"
            className={`w-full py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium relative overflow-hidden group ${isProcessing ? 'opacity-75 cursor-not-allowed' : ''}`}
            whileHover={isProcessing ? {} : { scale: 1.02 }}
            whileTap={isProcessing ? {} : { scale: 0.98 }}
            disabled={isProcessing}
          >
            <span className="relative z-10 flex items-center justify-center">
              {isProcessing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {mode === 'login' ? 'Logging in...' : 'Creating account...'}
                </>
              ) : (
                <>{mode === 'login' ? 'Login' : 'Create Account'}</>
              )}
            </span>
            <span className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
          </motion.button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className={`flex-1 h-px ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-200'}`}></div>
          <span className={`px-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>or</span>
          <div className={`flex-1 h-px ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-200'}`}></div>
        </div>

        {/* Test User Button */}
        <motion.button
          onClick={handleTestUser}
          className={`w-full py-3 px-6 rounded-xl border ${theme === 'dark' ? 'border-white/10 hover:border-cyan-400/30' : 'border-gray-200 hover:border-cyan-400/50'} ${theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-white hover:bg-gray-50'} text-sm font-medium flex items-center justify-center space-x-2 transition-all duration-200`}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          disabled={isProcessing}
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>Continue as Test User</span>
        </motion.button>
      </motion.div>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-xl rounded-2xl p-8 text-center max-w-sm mx-4 border border-white/10 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Welcome to AURA</h3>
              <p className="text-gray-300 mb-6">You're all set! Redirecting to your dashboard...</p>
              <div className="w-full bg-white/10 rounded-full h-1.5">
                <motion.div 
                  className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2, ease: 'linear' }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
