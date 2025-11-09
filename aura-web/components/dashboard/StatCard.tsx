'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  subtitle?: string;
  index: number;
}

export default function StatCard({ icon: Icon, title, value, subtitle, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: index * 0.1, type: 'spring' }}
      whileHover={{ y: -5, scale: 1.03 }}
      className="glass-card p-6 rounded-2xl border border-accent-primary/20 relative overflow-hidden group cursor-pointer"
    >
      {/* Floating animation */}
      <motion.div
        animate={{
          y: [0, -3, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: index * 0.2,
        }}
        className="relative z-10"
      >
        {/* Icon */}
        <motion.div
          className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-4 shadow-glow"
          whileHover={{ rotate: 360, scale: 1.1 }}
          transition={{ duration: 0.6 }}
        >
          <Icon className="w-6 h-6 text-white" />
        </motion.div>

        {/* Title */}
        <h4 className="text-sm font-medium text-[var(--text-secondary)] mb-2">{title}</h4>

        {/* Value */}
        <div className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-1">
          {value}
        </div>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>
        )}
      </motion.div>

      {/* Hover Glow Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-10 transition-opacity"
        style={{
          background: 'radial-gradient(circle at center, rgba(0, 198, 167, 0.2), transparent 70%)',
        }}
      />

      {/* Ambient Glow */}
      <motion.div
        className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent-primary/20 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          delay: index * 0.3,
        }}
      />

      {/* Border Glow on Hover */}
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 198, 167, 0.3), rgba(30, 144, 255, 0.3))',
          padding: '1px',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
    </motion.div>
  );
}
