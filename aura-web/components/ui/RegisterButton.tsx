'use client';

import { motion, useAnimation } from 'framer-motion';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useEffect } from 'react';

interface RegisterButtonProps {
  variant?: 'primary' | 'nav';
  className?: string;
}

export default function RegisterButton({ variant = 'primary', className = '' }: RegisterButtonProps) {
  const { theme } = useTheme();
  const controls = useAnimation();

  // Breathing animation
  useEffect(() => {
    controls.start({
      boxShadow: [
        theme === 'dark' 
          ? '0 0 15px rgba(0, 255, 240, 0.3)'
          : '0 0 10px rgba(0, 198, 180, 0.2)',
        theme === 'dark'
          ? '0 0 30px rgba(0, 255, 240, 0.5)'
          : '0 0 20px rgba(0, 198, 180, 0.4)',
        theme === 'dark'
          ? '0 0 15px rgba(0, 255, 240, 0.3)'
          : '0 0 10px rgba(0, 198, 180, 0.2)',
      ],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    });
  }, [theme, controls]);

  const buttonContent = (
    <motion.div
      className={`relative overflow-hidden group ${variant === 'primary' ? 'w-full' : ''} ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Button background with gradient */}
      <motion.div
        className={`absolute inset-0 rounded-full ${variant === 'primary' ? 'rounded-xl' : 'rounded-full'}`}
        style={{
          background: theme === 'dark' 
            ? 'linear-gradient(135deg, #00C6A7, #46C9E3)' 
            : 'linear-gradient(135deg, #00BFA0, #46C9E3)',
        }}
        animate={controls}
      />

      {/* Animated overlay for hover effect */}
      <motion.div
        className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300"
        initial={false}
      />

      {/* Button content */}
      <motion.div
        className={`relative z-10 flex items-center justify-center px-6 py-3 font-medium ${
          theme === 'dark' ? 'text-white' : 'text-[#0E1217]'
        }`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
      >
        {variant === 'primary' ? 'Register / Get Started →' : 'Register'}
        {/* Subtle glow effect */}
        <motion.div 
          className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle at center, #fff, transparent 70%)',
          }}
        />
      </motion.div>

      {/* Tooltip for primary variant */}
      {variant === 'primary' && (
        <motion.div 
          className="absolute -top-10 left-1/2 transform -translate-x-1/2 px-3 py-1.5 bg-black/80 backdrop-blur-md rounded-md text-white text-xs whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          initial={{ y: 5 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.2 }}
        >
          Join AURA and connect your world 🌐
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-black/80 rotate-45" />
        </motion.div>
      )}
    </motion.div>
  );

  // Wrap in Link component for navigation
  return (
    <Link href="/register" passHref legacyBehavior>
      {buttonContent}
    </Link>
  );
}
