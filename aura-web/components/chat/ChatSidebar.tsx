'use client';

import { motion } from 'framer-motion';
import { Plus, Sparkles, Compass, Clock, Settings, HelpCircle, Smartphone } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

// Note: Real chat history should come from API/database
// For now, this is a placeholder

const exploreItems = [
  { icon: Sparkles, label: 'Skills', count: 12 },
  { icon: Smartphone, label: 'Integrations', count: 6 },
  { icon: Compass, label: 'Explore', count: null },
];

interface ChatSidebarProps {
  onNewChat?: () => void;
}

export default function ChatSidebar({ onNewChat }: ChatSidebarProps = {}) {
  const [activeChat, setActiveChat] = useState(1);
  
  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    } else {
      // Reload the page to start fresh
      window.location.reload();
    }
  };

  return (
    <motion.aside
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className="w-72 h-screen glass-card border-r border-accent-primary/10 flex flex-col p-4 relative overflow-hidden"
    >
      {/* Glowing edge accent */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-accent-primary/50 to-transparent" />

      {/* AURA Logo */}
      <motion.div
        className="flex items-center gap-3 mb-8 px-2"
        whileHover={{ scale: 1.02 }}
      >
        <motion.div
          className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow relative"
          animate={{
            boxShadow: [
              '0 0 20px rgba(0, 198, 167, 0.4)',
              '0 0 30px rgba(0, 198, 167, 0.6)',
              '0 0 20px rgba(0, 198, 167, 0.4)',
            ],
          }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Sparkles className="w-5 h-5 text-white" />
          <motion.div
            className="absolute inset-0 rounded-xl bg-accent-primary/30"
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>
        <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          AURA
        </span>
      </motion.div>

      {/* New Chat Button */}
      <motion.button
        onClick={handleNewChat}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full px-4 py-3 mb-6 glass-card rounded-xl border border-accent-primary/20 hover:border-accent-primary/40 transition-all flex items-center gap-3 group relative overflow-hidden"
      >
        <motion.div
          className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-10 transition-opacity"
        />
        <Plus className="w-5 h-5 text-accent-primary relative z-10" />
        <span className="font-medium text-[var(--text-primary)] relative z-10">New Chat</span>
        
        {/* Ripple effect */}
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-accent-primary opacity-0 group-hover:opacity-100"
          animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
          transition={{ duration: 0.6 }}
        />
      </motion.button>

      {/* Explore Section */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3 px-2">
          Explore
        </h3>
        <div className="space-y-1">
          {exploreItems.map((item, index) => (
            <motion.button
              key={index}
              whileHover={{ x: 5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-3 py-2 rounded-lg hover:glass-card transition-all flex items-center gap-3 group"
            >
              <item.icon className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-accent-primary transition-colors" />
              <span className="text-sm text-[var(--text-secondary)] group-hover:bg-gradient-primary group-hover:bg-clip-text group-hover:text-transparent transition-all flex-1 text-left">
                {item.label}
              </span>
              {item.count && (
                <span className="text-xs text-[var(--text-secondary)] bg-accent-primary/10 px-2 py-0.5 rounded-full">
                  {item.count}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent Chats - Coming Soon */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3 px-2 flex items-center gap-2">
          <Clock className="w-3 h-3" />
          Recent
        </h3>
        <div className="space-y-1">
          <div className="px-3 py-8 text-center">
            <p className="text-sm text-[var(--text-secondary)] mb-2">💬</p>
            <p className="text-xs text-[var(--text-secondary)]">Your chat history will appear here</p>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-4 pt-4 border-t border-accent-primary/10 space-y-1">
        {[
          { icon: Settings, label: 'Settings' },
          { icon: HelpCircle, label: 'Help' },
        ].map((item, index) => (
          <motion.button
            key={index}
            whileHover={{ x: 5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full px-3 py-2 rounded-lg hover:glass-card transition-all flex items-center gap-3 group"
          >
            <item.icon className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-accent-primary transition-colors" />
            <span className="text-sm text-[var(--text-secondary)] group-hover:text-accent-primary transition-colors">
              {item.label}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.aside>
  );
}
