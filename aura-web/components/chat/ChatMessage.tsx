'use client';

import { motion } from 'framer-motion';
import { Bot, User, Smartphone } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  timestamp?: string;
  index: number;
  isTyping?: boolean;
  isSynced?: boolean;
  actionData?: {
    page?: string;
    action?: string;
  };
}

export default function ChatMessage({ 
  message, 
  isUser, 
  timestamp, 
  index,
  isTyping = false,
  isSynced = false,
  actionData
}: ChatMessageProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(isUser);

  useEffect(() => {
    if (!isUser && isTyping && !isComplete) {
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex < message.length) {
          setDisplayedText(message.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          setIsComplete(true);
          clearInterval(interval);
        }
      }, 30);
      return () => clearInterval(interval);
    } else {
      setDisplayedText(message);
      setIsComplete(true);
    }
  }, [message, isUser, isTyping, isComplete]);

  return (
    <motion.div
      initial={{ y: 20, opacity: 0, scale: 0.95 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{
        delay: index * 0.1,
        type: 'spring',
        stiffness: 200,
        damping: 20,
      }}
      className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-6 group`}
    >
      {/* Avatar */}
      <motion.div
        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 relative ${
          isUser 
            ? 'bg-gradient-to-br from-blue-500 to-cyan-500' 
            : 'bg-gradient-primary'
        } shadow-glow`}
        whileHover={{ scale: 1.1, rotate: isUser ? 0 : 360 }}
        transition={{ duration: 0.6 }}
      >
        {isUser ? (
          <User className="w-5 h-5 text-white" />
        ) : (
          <>
            <Bot className="w-5 h-5 text-white" />
            {/* Pulsing orb when typing */}
            {!isComplete && (
              <motion.div
                className="absolute inset-0 rounded-xl bg-accent-primary/50"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </>
        )}
      </motion.div>

      {/* Message Content */}
      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[70%]`}>
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 400 }}
          className={`relative px-6 py-4 rounded-2xl backdrop-blur-xl ${
            isUser
              ? 'bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20'
              : 'glass-card border border-accent-primary/30'
          }`}
        >
          {/* Glowing border effect for AURA messages */}
          {!isUser && (
            <motion.div
              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 198, 167, 0.2), rgba(30, 144, 255, 0.2))',
                padding: '1px',
                WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
              }}
            />
          )}

          <p className="text-[var(--text-primary)] leading-relaxed relative z-10 whitespace-pre-wrap">
            {displayedText}
            {/* Blinking cursor while typing */}
            {!isComplete && !isUser && (
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block w-0.5 h-5 bg-accent-primary ml-1 align-middle"
              />
            )}
          </p>

          {/* Typing indicator dots */}
          {!isComplete && !isUser && displayedText.length === 0 && (
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full bg-accent-primary"
                  animate={{
                    y: [0, -5, 0],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: i * 0.1,
                  }}
                />
              ))}
            </div>
          )}

          {/* SDK Sync Badge */}
          {isSynced && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -top-2 -right-2 flex items-center gap-1 px-2 py-1 bg-accent-primary/20 border border-accent-primary/40 rounded-full backdrop-blur-sm"
            >
              <Smartphone className="w-3 h-3 text-accent-primary" />
              <span className="text-xs text-accent-primary font-medium">Synced</span>
            </motion.div>
          )}
        </motion.div>

        {/* Timestamp */}
        {timestamp && isComplete && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xs text-[var(--text-secondary)] mt-1 px-2"
          >
            {timestamp}
          </motion.span>
        )}

        {/* Action Button - Navigate to Page */}
        {!isUser && actionData?.page && isComplete && (
          <motion.a
            href={actionData.page}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-400/30 hover:border-cyan-400/50 backdrop-blur-md transition-all duration-300 group"
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-sm font-medium text-cyan-300">
              {actionData.action === 'view_insights' && '📊 View Insights'}
              {actionData.action === 'view_integrations' && '🔗 View Integrations'}
              {actionData.action === 'view' && actionData.page.includes('settings') && '⚙️ Open Settings'}
              {actionData.action === 'view' && actionData.page.includes('sdk') && '📱 Open SDK'}
              {actionData.page === '/tasks' && '✅ View Task'}
              {!actionData.action && '👉 Go to Page'}
            </span>
            <svg 
              className="w-4 h-4 text-cyan-400 transform group-hover:translate-x-1 transition-transform" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </motion.a>
        )}
      </div>
    </motion.div>
  );
}
