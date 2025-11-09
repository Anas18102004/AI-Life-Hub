'use client';

import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export type OrbState = 'idle' | 'listening' | 'processing' | 'success';

interface AuraOrbProps {
  size?: number;
  state?: OrbState;
  isListening?: boolean; // Legacy prop, will be removed in future
}

export default function AuraOrb({ 
  size = 120, 
  state = 'idle',
  isListening: legacyListening = false 
}: AuraOrbProps) {
  const orbRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  // Handle legacy isListening prop for backward compatibility
  const currentState = legacyListening ? 'listening' : state;
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 25, stiffness: 150 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);
  
  const rotateX = useTransform(y, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-10, 10]);
  
  // State-based colors and animations
  const stateConfig = {
    idle: {
      primaryGradient: 'from-cyan-400 to-blue-500',
      pulseScale: [0.98, 1.03, 0.98],
      pulseOpacity: [0.4, 0.6, 0.4],
      duration: 2,
    },
    listening: {
      primaryGradient: 'from-rose-500 to-pink-600',
      pulseScale: [1, 1.2, 1],
      pulseOpacity: [0.8, 1, 0.8],
      duration: 1,
    },
    processing: {
      primaryGradient: 'from-amber-400 to-orange-500',
      pulseScale: [0.95, 1.1, 0.95],
      pulseOpacity: [0.7, 0.9, 0.7],
      duration: 0.8,
    },
    success: {
      primaryGradient: 'from-emerald-400 to-teal-500',
      pulseScale: [1, 1.5, 1],
      pulseOpacity: [0.8, 0.4, 0.8],
      duration: 0.5,
    },
  };
  
  const currentConfig = stateConfig[currentState] || stateConfig.idle;

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!orbRef.current) return;
      
      const rect = orbRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = (e.clientX - centerX) / (rect.width / 2);
      const deltaY = (e.clientY - centerY) / (rect.height / 2);
      
      mouseX.set(deltaX);
      mouseY.set(deltaY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div 
      ref={orbRef}
      className="relative cursor-pointer group"
      style={{ width: size, height: size }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      drag
      dragConstraints={{
        left: 0,
        right: typeof window !== 'undefined' ? window.innerWidth - size : 0,
        top: 0,
        bottom: typeof window !== 'undefined' ? window.innerHeight - size : 0,
      }}
      dragElastic={0.1}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            className="absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-2 bg-black/80 backdrop-blur-md rounded-lg text-white text-sm font-medium whitespace-nowrap z-50"
          >
            {currentState === 'idle' && 'Talk to AURA 🎙️'}
            {currentState === 'listening' && 'Listening... 👂'}
            {currentState === 'processing' && 'Processing... ⚡'}
            {currentState === 'success' && 'Success! ✅'}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-black/80 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Outer glow rings */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, var(--tw-gradient-stops))`,
        }}
        animate={{
          scale: isHovered ? [1, 1.3, 1] : currentConfig.pulseScale,
          opacity: isHovered ? [0.8, 1, 0.8] : currentConfig.pulseOpacity,
        }}
        transition={{
          duration: isHovered ? 0.8 : currentConfig.duration,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        custom={currentState}
        variants={{
          idle: { background: 'radial-gradient(circle, rgba(0, 198, 167, 0.4) 0%, transparent 70%)' },
          listening: { background: 'radial-gradient(circle, rgba(255, 59, 48, 0.6) 0%, transparent 70%)' },
          processing: { background: 'radial-gradient(circle, rgba(245, 158, 11, 0.6) 0%, transparent 70%)' },
          success: { background: 'radial-gradient(circle, rgba(16, 185, 129, 0.6) 0%, transparent 70%)' },
        }}
      />
      
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(30, 144, 255, 0.3) 0%, transparent 70%)',
        }}
        animate={{
          scale: isHovered ? [1, 1.2, 1] : [0.98, 1.05, 0.98],
          opacity: isHovered ? [0.6, 0.8, 0.6] : [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0.3,
        }}
      />

      {/* Main orb with parallax */}
      <motion.div
        className="absolute inset-0"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Core orb */}
        <motion.div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #00C6A7 0%, #1E90FF 50%, #00C6A7 100%)',
            boxShadow: '0 0 40px rgba(0, 198, 167, 0.8), 0 0 80px rgba(30, 144, 255, 0.6), inset 0 0 40px rgba(255, 255, 255, 0.3)',
          }}
          animate={{
            scale: isHovered ? [1, 1.08, 1] : [0.98, 1.03, 0.98],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Inner light reflections */}
          <div className="absolute inset-0">
            <motion.div
              className="absolute top-1/4 left-1/4 w-1/2 h-1/2 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.5) 0%, transparent 70%)',
              }}
              animate={{
                x: isHovered ? [0, 8, 0] : [0, 4, 0],
                y: isHovered ? [0, 8, 0] : [0, 4, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Ambient glow layer */}
      <motion.div
        className="absolute inset-0 rounded-full blur-xl"
        style={{
          background: 'radial-gradient(circle, rgba(0, 198, 167, 0.5) 0%, rgba(30, 144, 255, 0.4) 50%, transparent 70%)',
        }}
        animate={{
          scale: isHovered ? [1, 1.4, 1] : [1, 1.2, 1],
          opacity: isHovered ? [0.6, 0.8, 0.6] : [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </motion.div>
  );
}
