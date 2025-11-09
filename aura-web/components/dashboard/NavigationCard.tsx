'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface NavigationCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  gradient: string; // tailwind gradient e.g. 'from-violet-500 to-purple-600'
  stats?: { label: string; value: string };
  index?: number;
}

export default function NavigationCard({
  title,
  description,
  icon: Icon,
  href,
  gradient,
  stats,
  index = 0,
}: NavigationCardProps) {
  return (
    <Link href={href} className="block h-full">
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ 
          delay: index * 0.08,
          type: 'spring',
          stiffness: 100,
          damping: 15
        }}
        whileHover={{ 
          y: -5,
          scale: 1.03,
          transition: { 
            type: 'spring',
            stiffness: 300,
            damping: 20 
          } 
        }}
        whileTap={{ scale: 0.98 }}
        className="relative h-full overflow-hidden rounded-2xl p-6 cursor-pointer group"
        style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(25px)',
          WebkitBackdropFilter: 'blur(25px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}
      >
        {/* Gradient Glow Effect */}
        <motion.div 
          className={`absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-300 bg-gradient-to-br ${gradient}`}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.3, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />

        {/* Border Glow on Hover */}
        <motion.div 
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.05) inset',
          }}
          whileHover={{
            boxShadow: '0 0 0 1px rgba(0, 255, 240, 0.5) inset, 0 0 20px rgba(0, 255, 240, 0.1)',
          }}
          transition={{ duration: 0.3 }}
        />

        <div className="relative z-10 flex flex-col h-full">
          {/* Icon with floating animation */}
          <motion.div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 relative overflow-hidden`}
            whileHover={{ 
              scale: 1.1,
              rotate: [0, 5, -5, 0],
            }}
            transition={{ 
              duration: 0.6,
              rotate: { type: 'spring', stiffness: 300, damping: 10 }
            }}
          >
            <div 
              className={`absolute inset-0 rounded-2xl opacity-20 bg-gradient-to-br ${gradient}`}
            />
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${gradient} shadow-lg`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          </motion.div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white/90 mb-2 group-hover:text-white transition-colors duration-300">
                {title}
              </h3>
              <p className="text-sm text-white/60 mb-4 group-hover:text-white/80 transition-colors duration-300">
                {description}
              </p>
              
              {stats && (
                <motion.div 
                  className="mt-auto pt-4 border-t border-white/5 group-hover:border-white/10 transition-colors duration-300"
                  initial={{ opacity: 0.8, y: 5 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + (index || 0) * 0.05 }}
                >
                  <p className="text-xs text-white/50 group-hover:text-white/70 transition-colors duration-300">
                    {stats.label}
                  </p>
                  <p className="text-sm font-medium text-white/90 group-hover:text-white transition-colors duration-300">
                    {stats.value}
                  </p>
                </motion.div>
              )}
              
              {/* Subtle arrow indicator */}
              <motion.div 
                className="absolute bottom-4 right-4 text-white/40 group-hover:text-white/80 transition-colors duration-300"
                initial={{ x: 0 }}
                whileHover={{ x: 3 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </motion.div>
            </div>
          </div>
          
          {/* Subtle particles on hover */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-white/30"
              initial={{
                x: Math.random() * 100,
                y: Math.random() * 100,
                opacity: 0,
                scale: 0.5
              }}
              whileHover={{
                opacity: [0, 0.8, 0],
                scale: [0.5, 1.5, 0.5],
                x: Math.random() * 100,
                y: Math.random() * 100,
                transition: {
                  duration: 2 + Math.random() * 3,
                  repeat: Infinity,
                  repeatType: 'loop',
                  delay: i * 0.5
                }
              }}
            />
          ))}
        </div>
        
        {/* Hover gradient sweep */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100"
          initial={{ x: '-100%' }}
          whileHover={{ x: '100%' }}
          transition={{ duration: 0.6 }}
        />

        {/* Outline on hover */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            background:
              'linear-gradient(135deg, rgba(0, 198, 167, 0.35), rgba(30, 144, 255, 0.35))',
            padding: '1px',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            opacity: 0,
          }}
          whileHover={{ opacity: 1 }}
        />
      </motion.div>
    </Link>
  );
}
