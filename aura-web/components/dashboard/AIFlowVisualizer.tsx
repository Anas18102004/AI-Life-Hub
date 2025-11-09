'use client';

import { motion } from 'framer-motion';
import { Brain, Search, Cog, CheckCircle } from 'lucide-react';
import { useState } from 'react';

const steps = [
  { icon: Brain, label: 'Understand', description: 'Processing your request with AI' },
  { icon: Search, label: 'Retrieve', description: 'Fetching relevant context' },
  { icon: Cog, label: 'Plan', description: 'Creating action plan' },
  { icon: CheckCircle, label: 'Execute', description: 'Completing your task' },
];

interface AIFlowVisualizerProps {
  activeStep?: number;
}

export default function AIFlowVisualizer({ activeStep = 0 }: AIFlowVisualizerProps) {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  return (
    <div className="glass-card p-6 rounded-2xl border border-accent-primary/20">
      <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-6">AI Processing Pipeline</h3>
      
      <div className="relative flex items-center justify-between">
        {/* Connecting Line */}
        <svg className="absolute top-1/2 left-0 w-full h-1 -translate-y-1/2" style={{ zIndex: 0 }}>
          <motion.line
            x1="10%"
            y1="50%"
            x2="90%"
            y2="50%"
            stroke="rgba(0, 198, 167, 0.2)"
            strokeWidth="2"
          />
          <motion.line
            x1="10%"
            y1="50%"
            x2="90%"
            y2="50%"
            stroke="url(#flowGradient)"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: activeStep / (steps.length - 1) }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00C6A7" />
              <stop offset="100%" stopColor="#1E90FF" />
            </linearGradient>
          </defs>
        </svg>

        {/* Steps */}
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index <= activeStep;
          const isCurrent = index === activeStep;
          const isHovered = hoveredStep === index;

          return (
            <div
              key={index}
              className="relative z-10 flex flex-col items-center"
              onMouseEnter={() => setHoveredStep(index)}
              onMouseLeave={() => setHoveredStep(null)}
            >
              {/* Node */}
              <motion.div
                className={`w-14 h-14 rounded-xl flex items-center justify-center cursor-pointer relative ${
                  isActive ? 'bg-gradient-primary' : 'glass-card'
                } shadow-glow`}
                animate={{
                  scale: isCurrent ? [1, 1.1, 1] : 1,
                  boxShadow: isActive
                    ? [
                        '0 0 20px rgba(0, 198, 167, 0.4)',
                        '0 0 30px rgba(0, 198, 167, 0.6)',
                        '0 0 20px rgba(0, 198, 167, 0.4)',
                      ]
                    : '0 0 10px rgba(0, 198, 167, 0.1)',
                }}
                transition={{
                  scale: { duration: 1.5, repeat: isCurrent ? Infinity : 0 },
                  boxShadow: { duration: 2, repeat: isActive ? Infinity : 0 },
                }}
                whileHover={{ scale: 1.15 }}
              >
                <Icon
                  className={`w-6 h-6 ${
                    isActive ? 'text-white' : 'text-[var(--text-secondary)]'
                  } transition-colors`}
                />

                {/* Pulse Ring */}
                {isCurrent && (
                  <motion.div
                    className="absolute inset-0 rounded-xl border-2 border-accent-primary"
                    animate={{
                      scale: [1, 1.5],
                      opacity: [0.6, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                    }}
                  />
                )}
              </motion.div>

              {/* Label */}
              <motion.span
                className={`mt-2 text-xs font-medium ${
                  isActive ? 'text-accent-primary' : 'text-[var(--text-secondary)]'
                } transition-colors`}
                animate={{ opacity: isActive ? 1 : 0.6 }}
              >
                {step.label}
              </motion.span>

              {/* Tooltip */}
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full mt-4 px-4 py-2 glass-card rounded-lg border border-accent-primary/30 whitespace-nowrap z-20"
                >
                  <p className="text-xs text-[var(--text-primary)]">{step.description}</p>
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-accent-primary/30 rotate-45" />
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
