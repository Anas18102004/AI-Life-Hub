'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Smartphone, Wifi } from 'lucide-react';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatMessage from '@/components/chat/ChatMessage';
import ChatInputBar from '@/components/chat/ChatInputBar';
import SmartSuggestions from '@/components/chat/SmartSuggestions';
import ParticleBackground from '@/components/ParticleBackground';
import { useAgent } from '@/hooks/useAgent';
import { useAuth } from '@/hooks/useAuth';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: string;
  isTyping?: boolean;
  isSynced?: boolean;
  actionData?: {
    page?: string;
    action?: string;
  };
}

const initialMessages: Message[] = [
  {
    id: 1,
    text: "Hello! I'm AURA, your AI Life Companion. I'm here to help you plan, automate, and sync your life seamlessly. How can I assist you today?",
    isUser: false,
    timestamp: 'Just now',
    isTyping: false,
  },
];

export default function ChatPage() {
  // Use real agent hook
  const { messages: agentMessages, isProcessing, sendMessage, clearMessages } = useAgent();
  const { user } = useAuth();
  
  // Local UI state
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Convert agent messages to UI format
  const messages = agentMessages.length > 0 ? agentMessages : initialMessages;

  // Navigation handler
  const handleBackToDashboard = () => {
    window.location.href = '/dashboard';
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isProcessing) return;

    setShowSuggestions(false);
    
    // Send message through real agent hook
    await sendMessage(text);
  };

  const handleVoiceToggle = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => setIsListening(false), 3000);
    }
  };

  const handleSuggestionSelect = (text: string) => {
    handleSendMessage(text);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBackToDashboard}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all duration-300"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-sm font-medium">Dashboard</span>
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-white/10 border border-white/20">AURA Chat</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Particle Background */}
      <ParticleBackground />

      {/* Flowing gradient waves */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            background: 'radial-gradient(circle at 20% 50%, rgba(0, 198, 167, 0.05) 0%, transparent 50%)',
          }}
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Sidebar */}
      <ChatSidebar onNewChat={clearMessages} />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative z-10 mt-16">
        {/* Top Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card border-b border-accent-primary/10 px-8 py-6 flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold">
              <span className="text-[var(--text-secondary)]">Hello, </span>
              <span className="bg-gradient-primary bg-clip-text text-transparent">{user?.full_name || user?.username || 'User'}</span>
              <span className="ml-2">👋</span>
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Ask AURA anything about your tasks, reminders, or life.
            </p>
          </div>

          {/* SDK Status Badge */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-4 py-2 glass-card rounded-full border border-accent-primary/20 cursor-pointer group"
          >
            <motion.div
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              <Wifi className="w-4 h-4 text-accent-primary" />
            </motion.div>
            <span className="text-xs font-medium text-[var(--text-secondary)] group-hover:text-accent-primary transition-colors">
              Connected via RunAnywhere SDK
            </span>
            <Smartphone className="w-4 h-4 text-accent-primary" />
          </motion.div>
        </motion.header>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-4xl mx-auto">
            {/* Smart Suggestions */}
            {showSuggestions && messages.length === 1 && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mb-8"
              >
                <SmartSuggestions onSelect={handleSuggestionSelect} />
              </motion.div>
            )}

            {/* Messages */}
            {messages.map((msg, index) => (
              <ChatMessage
                key={msg.id}
                message={msg.text}
                isUser={msg.isUser}
                timestamp={msg.timestamp}
                index={index}
                isTyping={msg.isTyping}
                isSynced={msg.isSynced}
                actionData={msg.actionData}
              />
            ))}

            {/* Processing Indicator */}
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 mb-6"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                </div>
                <span className="text-sm text-[var(--text-secondary)]">AURA is thinking...</span>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="relative">
          {/* Send to Mobile Button */}
          <motion.button
            whileHover={{ scale: 1.1, rotate: 360 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.6 }}
            className="absolute -top-16 right-8 w-12 h-12 rounded-full bg-gradient-primary shadow-glow flex items-center justify-center group"
          >
            <Smartphone className="w-5 h-5 text-white" />
            
            {/* Tooltip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileHover={{ opacity: 1, y: 0 }}
              className="absolute bottom-full mb-2 px-3 py-1.5 glass-card rounded-lg whitespace-nowrap text-xs font-medium text-[var(--text-primary)] border border-accent-primary/30"
            >
              Send to Mobile
              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px w-2 h-2 bg-accent-primary/30 rotate-45" />
            </motion.div>

            {/* Beam animation on hover */}
            <motion.div
              className="absolute inset-0 rounded-full"
              whileHover={{
                boxShadow: [
                  '0 0 20px rgba(0, 198, 167, 0.4)',
                  '0 0 40px rgba(0, 198, 167, 0.6)',
                  '0 0 20px rgba(0, 198, 167, 0.4)',
                ],
              }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </motion.button>

          <ChatInputBar
            onSend={handleSendMessage}
            onVoiceToggle={handleVoiceToggle}
            isListening={isListening}
            disabled={isProcessing}
          />
        </div>
      </div>
    </div>
  );
}
