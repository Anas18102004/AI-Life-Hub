'use client';

import { motion } from 'framer-motion';
import { Mic, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  onVoiceToggle?: () => void;
  isListening?: boolean;
}

const suggestions = [
  'Plan my day',
  'Check my tasks',
  'Show insights',
  'Sync with mobile',
];

export default function ChatInput({ onSend, onVoiceToggle, isListening = false }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-3">
      {/* Suggestions */}
      {!message && !isFocused && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-2"
        >
          {suggestions.map((suggestion, index) => (
            <motion.button
              key={index}
              onClick={() => setMessage(suggestion)}
              className="px-4 py-2 glass-card rounded-full text-sm text-[var(--text-secondary)] hover:text-accent-primary hover:border-accent-primary/30 transition-all border border-transparent"
              whileHover={{ y: -2, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="w-3 h-3 inline mr-1" />
              {suggestion}
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Input Container */}
      <motion.div
        className={`glass-card rounded-2xl border transition-all ${
          isFocused ? 'border-accent-primary/50 shadow-glow' : 'border-accent-primary/20'
        }`}
        animate={{
          boxShadow: isFocused
            ? '0 0 30px rgba(0, 198, 167, 0.3)'
            : '0 0 10px rgba(0, 198, 167, 0.1)',
        }}
      >
        <div className="flex items-end gap-3 p-4">
          {/* Voice Button */}
          <motion.button
            onClick={onVoiceToggle}
            className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden ${
              isListening ? 'bg-gradient-primary' : 'glass-card'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Mic className={`w-5 h-5 ${isListening ? 'text-white' : 'text-accent-primary'}`} />
            
            {/* Ripple effect when listening */}
            {isListening && (
              <>
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-xl border-2 border-accent-primary"
                    animate={{
                      scale: [1, 1.5],
                      opacity: [0.6, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.5,
                    }}
                  />
                ))}
              </>
            )}
          </motion.button>

          {/* Text Input */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Ask AURA anything..."
            className="flex-1 bg-transparent border-none outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] resize-none min-h-[48px] max-h-32"
            rows={1}
          />

          {/* Send Button */}
          <motion.button
            onClick={handleSend}
            disabled={!message.trim()}
            className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden ${
              message.trim() ? 'bg-gradient-primary' : 'glass-card opacity-50'
            }`}
            whileHover={message.trim() ? { scale: 1.1 } : {}}
            whileTap={message.trim() ? { scale: 0.9 } : {}}
          >
            {/* Gradient Sweep on Hover */}
            {message.trim() && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.5 }}
              />
            )}
            <Send className={`w-5 h-5 ${message.trim() ? 'text-white' : 'text-[var(--text-secondary)]'} relative z-10`} />
          </motion.button>
        </div>

        {/* Waveform when listening */}
        {isListening && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-4"
          >
            <div className="flex items-center justify-center gap-1 h-8">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-accent-primary rounded-full"
                  animate={{
                    height: [8, 24, 8],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.05,
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
