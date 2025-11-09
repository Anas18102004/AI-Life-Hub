'use client';

import { motion } from 'framer-motion';

type OrbState = 'idle' | 'listening' | 'responding' | 'syncing';

interface VoiceOrbProps {
  state?: OrbState;
  size?: number;
}

export default function VoiceOrb({ state = 'idle', size = 60 }: VoiceOrbProps) {
  const getStateColors = () => {
    switch (state) {
      case 'listening':
        return {
          primary: 'rgba(0, 198, 167, 0.6)',
          secondary: 'rgba(0, 255, 240, 0.4)',
          glow: '0 0 40px rgba(0, 198, 167, 0.8)',
        };
      case 'responding':
        return {
          primary: 'rgba(30, 144, 255, 0.6)',
          secondary: 'rgba(70, 201, 227, 0.4)',
          glow: '0 0 40px rgba(30, 144, 255, 0.8)',
        };
      case 'syncing':
        return {
          primary: 'rgba(138, 43, 226, 0.6)',
          secondary: 'rgba(186, 85, 211, 0.4)',
          glow: '0 0 40px rgba(138, 43, 226, 0.8)',
        };
      default:
        return {
          primary: 'rgba(0, 198, 167, 0.4)',
          secondary: 'rgba(30, 144, 255, 0.3)',
          glow: '0 0 20px rgba(0, 198, 167, 0.4)',
        };
    }
  };

  const colors = getStateColors();

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Outer Rings */}
      {state !== 'idle' && (
        <>
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full border-2"
              style={{
                borderColor: colors.primary,
                width: size,
                height: size,
              }}
              animate={{
                scale: [1, 1.5 + i * 0.3, 1],
                opacity: [0.6, 0, 0.6],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            />
          ))}
        </>
      )}

      {/* Core Orb */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: size * 0.7,
          height: size * 0.7,
          background: `radial-gradient(circle, ${colors.primary}, ${colors.secondary})`,
          boxShadow: colors.glow,
        }}
        animate={{
          scale: state === 'idle' ? [0.98, 1.03, 0.98] : [1, 1.1, 1],
        }}
        transition={{
          duration: state === 'idle' ? 4 : 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Inner Shimmer */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4), transparent 60%)',
          }}
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </motion.div>

      {/* Waveform for responding state */}
      {state === 'responding' && (
        <div className="absolute flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 bg-white rounded-full"
              animate={{
                height: [8, 20, 8],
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
    </div>
  );
}
