'use client';

import { motion } from 'framer-motion';
import { Smartphone, Globe } from 'lucide-react';

export default function RunAnywhereBadge() {
  return (
    <motion.div
      className="relative inline-flex items-center gap-3 px-6 py-3 glass-card rounded-full overflow-hidden group cursor-pointer"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Animated background shimmer */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-accent-primary/20 to-transparent"
        animate={{
          x: ['-100%', '200%'],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      
      {/* Icons with rotation */}
      <motion.div
        className="relative z-10"
        animate={{
          rotate: [0, 360],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        <div className="relative">
          <Globe className="w-5 h-5 text-accent-primary" />
          <motion.div
            className="absolute inset-0"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            <Globe className="w-5 h-5 text-accent-primary" />
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="relative z-10"
        animate={{
          y: [0, -2, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <Smartphone className="w-5 h-5 text-accent-secondary" />
      </motion.div>

      {/* Text */}
      <div className="relative z-10">
        <span className="text-sm font-semibold bg-gradient-primary bg-clip-text text-transparent">
          Powered by RunAnywhere SDK
        </span>
      </div>

      {/* Holographic edge glow */}
      <motion.div
        className="absolute inset-0 rounded-full border border-accent-primary/30"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
      />
    </motion.div>
  );
}
