'use client';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          'agent-id': string;
          'visible'?: 'true' | 'false';
          style?: React.CSSProperties;
        },
        HTMLElement
      >;
    }
  }
}

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useTheme } from '@/components/ThemeProvider';
import { 
  CheckSquare, 
  MessageSquare,
  Smartphone,
  Settings,
  BarChart2,
  Plug,
  Moon,
  Sun,
  Mic,
  TrendingUp,
  Calendar,
  User,
  Cloud,
  Sparkles,
  Zap
} from 'lucide-react';
import AuraOrb from '@/components/AuraOrb';

type IconType = React.ComponentType<{ className?: string }>;

interface NavigationCardProps {
  title: string;
  description: string;
  icon: IconType;
  href: string;
  gradient: string;
  stats: { label: string; value: string };
  index?: number;
}

interface QuickStatProps {
  icon: IconType;
  label: string;
  value: string;
  change: string;
}

const navigationCards: Omit<NavigationCardProps, 'index'>[] = [
  {
    title: '🧠 AURA Chat',
    description: 'Talk to your AI assistant',
    icon: MessageSquare,
    href: '/chat',
    gradient: 'from-cyan-500 to-blue-600',
    stats: { label: 'Status', value: 'Online' },
  },
  {
    title: '🗓️ Tasks',
    description: 'Manage Tasks & Reminders',
    icon: CheckSquare,
    href: '/tasks',
    gradient: 'from-emerald-500 to-green-500',
    stats: { label: 'Pending', value: '5' },
  },
  {
    title: '📊 Insights',
    description: 'View Productivity Insights',
    icon: BarChart2,
    href: '/insights',
    gradient: 'from-blue-500 to-sky-500',
    stats: { label: 'This Week', value: '87%' },
  },
  {
    title: '🔗 Integrations',
    description: 'Connect Your Apps',
    icon: Plug,
    href: '/integrations',
    gradient: 'from-violet-500 to-pink-500',
    stats: { label: 'Connected', value: '4/6' },
  },
  {
    title: '⚙️ Settings',
    description: 'Customize AURA',
    icon: Settings,
    href: '/settings',
    gradient: 'from-amber-500 to-orange-500',
    stats: { label: 'Updated', value: 'v2.1.4' },
  },
  {
    title: '📱 SDK Connect',
    description: 'RunAnywhere Link',
    icon: Cloud,
    href: '/sdk-connect',
    gradient: 'from-cyan-400 to-teal-500',
    stats: { label: 'Status', value: 'Online' },
  }
];

const quickStats: QuickStatProps[] = [
  { icon: TrendingUp, label: "Today's Focus", value: '86%', change: '+12%' },
  { icon: CheckSquare, label: 'Completed', value: '24', change: '+8' },
  { icon: Calendar, label: 'Upcoming', value: '7', change: 'Today' },
  { icon: TrendingUp, label: 'Streak', value: '15d', change: 'Record!' },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  },
};

const NavigationCard = ({
  title,
  description,
  icon: Icon,
  href,
  gradient,
  stats,
  index = 0,
}: NavigationCardProps) => {
  return (
    <a 
      href={href}
      className="block group relative h-full"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, type: 'spring' }}
        className="h-full flex flex-col bg-white/5 backdrop-blur-lg rounded-3xl border border-white/20 p-6 transition-all duration-500 hover:bg-white/10 hover:border-white/30 hover:shadow-2xl hover:shadow-white/10 hover:scale-105"
        whileHover={{ 
          y: -8,
          transition: { duration: 0.3, ease: "easeOut" }
        }}
      >
        <div className="flex items-start justify-between mb-4">
          <motion.div 
            className={`p-3 rounded-2xl bg-gradient-to-br ${gradient} shadow-lg`}
            whileHover={{ scale: 1.1 }}
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-white/10 text-white/80 backdrop-blur-sm">
            {stats.value} {stats.label}
          </span>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2 bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
          {title}
        </h3>
        <p className="text-sm text-white/70 mb-4 flex-grow">{description}</p>
        <motion.div 
          className="flex items-center text-sm text-cyan-400 group-hover:text-cyan-300 transition-colors"
          whileHover={{ x: 4 }}
        >
          <span>Explore</span>
          <svg 
            className="w-4 h-4 ml-2 transform group-hover:translate-x-2 transition-transform duration-300" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </motion.div>
      </motion.div>
    </a>
  );
};

const VoiceOrb = ({ isListening, toggleListening }: { isListening: boolean; toggleListening: () => void }) => {
  return (
    <motion.button
      onClick={toggleListening}
      className={`relative w-16 h-16 rounded-full flex items-center justify-center ${
        isListening 
          ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30' 
          : 'bg-white/10 backdrop-blur-md hover:bg-white/20'
      } transition-all duration-300`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label={isListening ? 'Stop listening' : 'Start voice command'}
    >
      {isListening ? (
        <>
          <div className="absolute inset-0 rounded-full bg-cyan-400 animate-ping opacity-20" />
          <Mic className="h-6 w-6 text-white" />
        </>
      ) : (
        <Mic className="h-6 w-6 text-cyan-400" />
      )}
      
      {isListening && (
        <motion.div 
          className="absolute inset-0 rounded-full bg-cyan-500/20"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
      )}
    </motion.button>
  );
};

const ParticleBackground = () => {
  return (
    <div className="fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-950" />
      <div className="absolute inset-0 opacity-20" 
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />
    </div>
  );
};

export default function Dashboard() {
  const { theme, toggleTheme } = useTheme();
  const [isListening, setIsListening] = useState(false);
  const [userName, setUserName] = useState('User');
  const [voiceCommand, setVoiceCommand] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const controls = useAnimation();

  const toggleVoice = () => {
    const newState = !isListening;
    setIsListening(newState);
    
    if (newState) {
      controls.start({
        scale: [1, 1.1, 1],
        opacity: [0.8, 1, 0.8],
        transition: { 
          duration: 1.5,
          repeat: Infinity,
          repeatType: 'reverse' as const
        }
      });
      
      // Mock voice command processing
      setTimeout(() => {
        const commands = [
          'Opening Tasks...',
          'Showing Insights...', 
          'Connecting to SDK...',
          'Planning your day...'
        ];
        const randomCommand = commands[Math.floor(Math.random() * commands.length)];
        setVoiceCommand(randomCommand);
        setIsProcessing(true);
        
        setTimeout(() => {
          setIsProcessing(false);
          setVoiceCommand('');
          setIsListening(false);
          controls.stop();
        }, 2000);
      }, 1500);
    } else {
      setIsProcessing(false);
      setVoiceCommand('');
      controls.stop();
    }
  };

  useEffect(() => {
    const name = typeof window !== 'undefined' ? localStorage.getItem('userName') || 'User' : 'User';
    setUserName(name);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-bg to-dark-bg-end text-white overflow-hidden relative">
      <ParticleBackground />
      
      {/* Ambient background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-1/2 -left-1/4 w-1/2 h-1/2 bg-cyan-500/10 rounded-full mix-blend-soft-light blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-purple-500/15 rounded-full mix-blend-soft-light blur-3xl"
          animate={{
            x: [0, -80, 0],
            y: [0, 60, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* 🌌 AURA Intelligence Control Panel - Living Interface */}
        <header className="p-6 backdrop-blur-2xl bg-white/6 border-b border-white/20 relative overflow-hidden">
          {/* Dynamic Background Layers */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/8 via-purple-500/6 to-blue-500/8" />
          
          {/* Holographic Bottom Border */}
          <motion.div
            className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent"
            animate={{
              x: ['-100%', '200%'],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          <div className="relative z-10 flex items-center justify-between space-x-8">
            {/* 🧠 LEFT SECTION - AURA Identity Zone */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex items-center space-x-6"
            >
              {/* Interactive AURA Orb */}
              <motion.div
                className="relative cursor-pointer group"
                whileHover={{ 
                  scale: 1.05,
                  rotateX: -5,
                  rotateY: 5,
                  transition: { duration: 0.3 }
                }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Main Orb */}
                <motion.div
                  className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 shadow-2xl shadow-cyan-400/40"
                  animate={{
                    scale: [0.98, 1.03, 0.98],
                    boxShadow: [
                      '0 0 20px rgba(0, 198, 167, 0.4), 0 0 40px rgba(30, 144, 255, 0.3)',
                      '0 0 40px rgba(0, 198, 167, 0.6), 0 0 80px rgba(30, 144, 255, 0.4)',
                      '0 0 20px rgba(0, 198, 167, 0.4), 0 0 40px rgba(30, 144, 255, 0.3)',
                    ],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* State-based Glow */}
                <motion.div
                  className="absolute inset-0 rounded-full"
                  animate={{
                    backgroundColor: isListening 
                      ? 'rgba(0, 255, 240, 0.2)' 
                      : isProcessing
                      ? 'rgba(30, 144, 255, 0.15)'
                      : 'rgba(0, 198, 167, 0.1)',
                    scale: isListening ? [1, 1.3, 1] : [1, 1.1, 1],
                  }}
                  transition={{ duration: 0.5 }}
                />

                {/* Light Rays */}
                {[...Array(4)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-cyan-400 rounded-full"
                    style={{
                      left: '50%',
                      top: '50%',
                    }}
                    animate={{
                      x: [0, Math.cos((i * Math.PI * 2) / 4) * 30],
                      y: [0, Math.sin((i * Math.PI * 2) / 4) * 30],
                      opacity: [0, 1, 0],
                      scale: [0, 1.5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.3,
                    }}
                  />
                ))}
              </motion.div>

              {/* Brand Identity */}
              <div className="flex flex-col">
                <motion.h1
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="text-2xl font-bold bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent"
                >
                  AURA – The AI Life Hub
                </motion.h1>
                
                {/* Dynamic Tagline */}
                <AnimatePresence mode="wait">
                  <motion.p
                    key={isListening ? 'listening' : isProcessing ? 'processing' : 'welcome'}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4 }}
                    className="text-sm text-cyan-300/80 flex items-center space-x-2"
                  >
                    {isListening ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        <span>Listening for commands...</span>
                      </>
                    ) : isProcessing ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                        <span>Processing your request...</span>
                      </>
                    ) : (
                      <>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>Welcome back, {userName} 👋 • Connected via RunAnywhere SDK 🌐</span>
                      </>
                    )}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* 💬 CENTER SECTION - Command Input Bar */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="flex-1 max-w-2xl mx-8"
            >
              <div className="relative">
                {/* Glass Command Bar */}
                <motion.div
                  className={`relative rounded-2xl backdrop-blur-xl border transition-all duration-500 ${
                    isListening
                      ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400/50 shadow-2xl shadow-cyan-400/20'
                      : 'bg-white/15 border-white/20 hover:border-cyan-300/40 hover:shadow-lg hover:shadow-cyan-400/10'
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center px-4 py-3">
                    {/* Mic Icon */}
                    <motion.button
                      onClick={toggleVoice}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors duration-300"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Mic className={`h-5 w-5 ${isListening ? 'text-cyan-300' : 'text-white/70'}`} />
                    </motion.button>

                    {/* Input Placeholder */}
                    <div className="flex-1 px-4">
                      <AnimatePresence mode="wait">
                        {isListening ? (
                          <motion.div
                            key="listening"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center space-x-3"
                          >
                            {/* Waveform Visualization */}
                            <div className="flex space-x-1">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <motion.div
                                  key={i}
                                  className="w-1 h-4 bg-cyan-400 rounded-full"
                                  animate={{
                                    height: [4, 12, 8, 16, 4],
                                    opacity: [0.6, 1, 0.8, 1, 0.6],
                                  }}
                                  transition={{
                                    duration: 1.2,
                                    repeat: Infinity,
                                    delay: i * 0.1,
                                  }}
                                />
                              ))}
                            </div>
                            <span className="text-cyan-200 text-sm font-medium">Listening...</span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-white/60 text-sm"
                          >
                            Ask AURA or say 'Hey AURA'...
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Send/Search Icon */}
                    <motion.button
                      className="p-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 transition-all duration-300"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Zap className="h-5 w-5 text-cyan-300" />
                    </motion.button>
                  </div>

                  {/* Border Glow Animation */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400/10 via-transparent to-blue-400/10"
                    animate={{
                      x: ['-100%', '200%'],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                </motion.div>
              </div>
            </motion.div>

            {/* 🧠 RIGHT SECTION - User Interaction Panel */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex items-center space-x-4"
            >
              {/* SDK Status Chip */}
              <motion.div
                className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30"
                whileHover={{ 
                  scale: 1.05,
                  backgroundColor: 'rgba(16, 185, 129, 0.25)',
                }}
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-sm text-emerald-300/90">SDK Connected</span>
                <motion.div
                  className="absolute inset-0 rounded-xl bg-emerald-400/10"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0, 0.5, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
              </motion.div>


              {/* User Avatar with Profile Link */}
              <div className="relative group">
                <Link href="/profile">
                  <motion.div
                    className="relative cursor-pointer"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    title="View Profile"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center border-2 border-white/20 backdrop-blur-md">
                      <span className="text-white font-semibold text-sm">
                        {userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-cyan-400/50"
                      whileHover={{ 
                        scale: 1.1,
                        opacity: 1,
                      }}
                      initial={{ opacity: 0 }}
                    />
                  </motion.div>
                </Link>
                {/* Tooltip */}
                <div className="absolute right-0 mt-2 w-28 px-2 py-1 bg-gray-900/90 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  View Profile
                  <div className="absolute -top-1 right-3 w-2 h-2 bg-gray-900/90 transform rotate-45"></div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Command Confirmation Flash */}
          <AnimatePresence>
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-cyan-400/10"
              />
            )}
          </AnimatePresence>
        </header>

        <main className="flex-1 container mx-auto px-6 py-8 pb-24">
          {/* Quick Stats */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12"
            initial="hidden"
            animate="show"
            variants={container}
          >
            {quickStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div 
                  key={stat.label}
                  variants={item}
                  className="bg-white/10 backdrop-blur-lg rounded-2xl p-5 border border-white/20 hover:border-white/30 transition-all duration-500 hover:scale-105"
                >
                  <div className="flex items-center space-x-4">
                    <motion.div 
                      className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20"
                      whileHover={{ scale: 1.1 }}
                    >
                      <Icon className="h-6 w-6 text-cyan-400" />
                    </motion.div>
                    <div>
                      <p className="text-sm text-white/60 mb-1">{stat.label}</p>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-2xl font-bold text-white">{stat.value}</span>
                        <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/30 text-emerald-300 backdrop-blur-sm">
                          {stat.change}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Main Navigation Cards Grid */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {navigationCards.map((card, index) => (
              <motion.div 
                key={card.title} 
                variants={item}
                custom={index}
              >
                <NavigationCard
                  title={card.title}
                  description={card.description}
                  icon={card.icon}
                  href={card.href}
                  gradient={card.gradient}
                  stats={card.stats}
                  index={index}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Voice Command Panel */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="mt-12 p-6 rounded-3xl bg-gradient-to-r from-cyan-500/15 to-blue-500/15 backdrop-blur-xl border border-white/20"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <motion.div
                      className="w-4 h-4 bg-cyan-400 rounded-full"
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [0.8, 1, 0.8],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    <div className="absolute inset-0 rounded-full bg-cyan-400 animate-ping opacity-50" />
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-cyan-100 mb-1">
                      {isProcessing ? voiceCommand : 'Listening for commands...'}
                    </p>
                    <p className="text-sm text-cyan-300/70">
                      Try: "Hey AURA, open Insights" or "Plan my day"
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Aura Orb */}
      <motion.div 
        className="fixed right-8 bottom-8 z-50"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7, duration: 0.5 }}
      >
        <a href="/chat" className="block">
          <AuraOrb size={80} />
        </a>
      </motion.div>

      {/* Voice Orb */}
      <div className="fixed bottom-8 left-8 z-50">
        <VoiceOrb isListening={isListening} toggleListening={toggleVoice} />
      </div>
    </div>
  );
}
