'use client';

import { motion } from 'framer-motion';
import { Mic, Send, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface ChatInputBarProps {
  onSend: (message: string) => void;
  onVoiceToggle?: () => void;
  isListening?: boolean;
  disabled?: boolean;
}

export default function ChatInputBar({ 
  onSend, 
  onVoiceToggle, 
  isListening = false,
  disabled = false 
}: ChatInputBarProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message);
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [message]);

  return (
    <div className="w-full max-w-4xl mx-auto px-6 pb-6">
      <motion.div
        className={`relative glass-card rounded-2xl border transition-all ${
          isFocused 
            ? 'border-accent-primary/50 shadow-glow' 
            : 'border-accent-primary/20'
        }`}
        animate={{
          boxShadow: isFocused
            ? '0 0 30px rgba(0, 198, 167, 0.3), 0 8px 32px rgba(0, 198, 167, 0.15)'
            : '0 0 10px rgba(0, 198, 167, 0.1)',
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Glowing top edge when focused */}
        {isFocused && (
          <motion.div
            className="absolute -top-px left-0 right-0 h-px bg-gradient-primary"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5 }}
          />
        )}

        <div className="flex items-end gap-3 p-4">
          {/* Voice Button */}
          <motion.button
            onClick={onVoiceToggle}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden transition-all ${
              isListening 
                ? 'bg-gradient-primary shadow-glow' 
                : 'glass-card hover:border-accent-primary/40'
            }`}
          >
            <Mic className={`w-5 h-5 ${isListening ? 'text-white' : 'text-accent-primary'}`} />
            
            {/* Ripple rings when listening */}
            {isListening && (
              <>
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-xl border-2 border-accent-primary"
                    animate={{
                      scale: [1, 1.8],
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
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Ask AURA…"
              disabled={disabled}
              className="w-full bg-transparent border-none outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] resize-none min-h-[28px] max-h-32 leading-7"
              rows={1}
            />
            
            {/* Blinking cursor when empty */}
            {!message && !isFocused && (
              <motion.div
                className="absolute left-0 top-1 w-0.5 h-5 bg-accent-primary/50"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </div>

          {/* Model Selector */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-3 py-2 glass-card rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-accent-primary hover:border-accent-primary/30 transition-all flex items-center gap-1"
          >
            AURA v1.0
            <ChevronDown className="w-3 h-3" />
          </motion.button>

          {/* Send Button */}
          <motion.button
            onClick={handleSend}
            disabled={!message.trim() || disabled}
            whileHover={message.trim() && !disabled ? { scale: 1.1 } : {}}
            whileTap={message.trim() && !disabled ? { scale: 0.9 } : {}}
            className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden transition-all ${
              message.trim() && !disabled
                ? 'bg-gradient-primary shadow-glow cursor-pointer'
                : 'glass-card opacity-50 cursor-not-allowed'
            }`}
          >
            {/* Gradient sweep on hover */}
            {message.trim() && !disabled && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: '-100%' }}
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.5 }}
              />
            )}
            <Send className={`w-5 h-5 ${message.trim() && !disabled ? 'text-white' : 'text-[var(--text-secondary)]'} relative z-10`} />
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
