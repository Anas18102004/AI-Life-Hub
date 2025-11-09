'use client';

import { motion } from 'framer-motion';
import { Calendar, Mail, CheckSquare, Smartphone, Sparkles } from 'lucide-react';

const suggestions = [
  { icon: Calendar, text: 'Plan my day', gradient: 'from-violet-500 to-purple-600' },
  { icon: Mail, text: 'Summarize my emails', gradient: 'from-cyan-500 to-blue-600' },
  { icon: CheckSquare, text: 'Show tasks', gradient: 'from-green-500 to-emerald-600' },
  { icon: Smartphone, text: 'Sync mobile', gradient: 'from-pink-500 to-rose-600' },
];

interface SmartSuggestionsProps {
  onSelect: (text: string) => void;
}

export default function SmartSuggestions({ onSelect }: SmartSuggestionsProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {suggestions.map((suggestion, index) => {
        const Icon = suggestion.icon;
        
        return (
          <motion.button
            key={index}
            onClick={() => onSelect(suggestion.text)}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              delay: index * 0.1,
              type: 'spring',
              stiffness: 200,
              damping: 15 
            }}
            whileHover={{ 
              y: -5, 
              scale: 1.05,
            }}
            whileTap={{ scale: 0.95 }}
            className="group relative px-5 py-3 glass-card rounded-full border border-accent-primary/20 hover:border-accent-primary/40 transition-all overflow-hidden"
          >
            {/* Gradient glow on hover */}
            <motion.div
              className={`absolute inset-0 bg-gradient-to-r ${suggestion.gradient} opacity-0 group-hover:opacity-10 transition-opacity`}
            />
            
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.6 }}
            />

            <div className="relative z-10 flex items-center gap-2">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <Icon className="w-4 h-4 text-accent-primary" />
              </motion.div>
              <span className="text-sm font-medium text-[var(--text-primary)] group-hover:bg-gradient-primary group-hover:bg-clip-text group-hover:text-transparent transition-all">
                {suggestion.text}
              </span>
              <Sparkles className="w-3 h-3 text-accent-primary/50 group-hover:text-accent-primary transition-colors" />
            </div>

            {/* Bottom glow line */}
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-px bg-gradient-primary opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </motion.button>
        );
      })}
    </div>
  );
}
