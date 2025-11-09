'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mic, Palette, Bell, Smartphone, Check, Moon, Sun, Wifi, Volume2, 
  Settings, Sparkles, Zap, Eye, EyeOff, ChevronDown, Home, Link2, Activity,
  Monitor, ArrowLeft, X, CheckSquare, Mail, Globe
} from 'lucide-react';
import Link from 'next/link';
// Assuming '@/components/ThemeProvider' correctly exports useTheme
import { useTheme } from '@/components/ThemeProvider';
import { useSettings } from '@/hooks/useSettings'; 

export default function SettingsPage() {
  // --- State Initialization ---
  const { theme: currentTheme, toggleTheme } = useTheme();
  const [isListening, setIsListening] = useState(false);
  const [voiceIntensity, setVoiceIntensity] = useState(0);
  const [showDevicesModal, setShowDevicesModal] = useState(false);
  const [accentColor, setAccentColor] = useState('teal');
  const [glassIntensity, setGlassIntensity] = useState(50);
  const [isConnected, setIsConnected] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // Real-time WebSocket connection for AI chat integration
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const { updatedSetting } = useSettings(userId || undefined);
  
  // Handle AI settings updates
  useEffect(() => {
    if (updatedSetting) {
      console.log(`✨ AI updated setting: ${updatedSetting.key} = ${updatedSetting.value}`);
      // You can apply the setting change here
    }
  }, [updatedSetting]);

  // Combined Notification State (resolves errors from previous fragmented state)
  const [notifications, setNotifications] = useState({
    taskReminders: true,
    emailSummaries: false,
    sdkPush: true,
    voiceAlerts: true,
  });

  // --- Handlers ---

  const handleTestSDK = () => {
    // This function was unused in the original but kept for future use
    setIsConnected(true);
  };

  // Improved toggle function for notifications
  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleVoiceCommand = (command: string) => {
    if (command.includes('theme')) {
      // Toggle theme on voice command
      toggleTheme();
    }
    
    if (command.includes('test voice')) {
      setIsListening(true);
      setTimeout(() => setIsListening(false), 2000);
    }
  };

  const toggleVoice = () => {
    setIsListening(prev => {
      const newState = !prev;
      if (newState) {
        // Automatically stop listening after 3 seconds if started
        setTimeout(() => {
          setIsListening(false);
        }, 3000);
      }
      return newState;
    });
  };

  // --- Effects ---

  // Mouse move effect for Parallax Cursor
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Voice Intensity/Waveform effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isListening) {
      interval = setInterval(() => {
        setVoiceIntensity(Math.random() * 100);
      }, 100);
    } else {
      setVoiceIntensity(0);
    }
    return () => clearInterval(interval);
  }, [isListening]);

  // --- Component Render ---
  return (
    <div className={`min-h-screen relative overflow-hidden ${currentTheme === 'dark' ? 'bg-gradient-to-br from-[#0E1217] to-[#101820]' : 'bg-gradient-to-br from-[#F8FAFC] to-[#E8F0FF]'}`}>
      
      {/* Ambient Background Elements (Z-0) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        
        {/* Floating Orbs */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] rounded-full opacity-20"
            animate={{
              x: [0, 100, 0],
              y: [0, -50, 0],
              scale: [1, 1.5, 1]
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.5
            }}
            style={{
              left: `${10 + (i * 12)}%`,
              top: `${20 + (i * 8)}%`
            }}
          />
        ))}

        {/* Gradient Waves */}
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              'radial-gradient(circle at 20% 50%, #00C6A7 0%, transparent 50%)',
              'radial-gradient(circle at 80% 50%, #1E90FF 0%, transparent 50%)',
              'radial-gradient(circle at 20% 50%, #00C6A7 0%, transparent 50%)'
            ]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />

        {/* Parallax Cursor Effect */}
        <motion.div
          className="absolute w-96 h-96 rounded-full bg-gradient-to-r from-[#00C6A7]/10 to-[#1E90FF]/10 blur-3xl"
          animate={{
            x: mousePosition.x - 192,
            y: mousePosition.y - 192
          }}
          transition={{
            type: 'spring',
            stiffness: 50,
            damping: 20
          }}
        />
      </div>

      {/* Navigation (Z-10) */}
      <nav className="relative z-10 border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <motion.div 
                className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: 'spring', stiffness: 300 }}
              />
              <span className="text-2xl font-bold bg-gradient-to-r from-violet-500 to-cyan-500 bg-clip-text text-transparent">
                AURA
              </span>
            </Link>
            <div className="flex items-center gap-4">
              
              {/* Voice Control Button */}
              <motion.button
                onClick={toggleVoice}
                className={`relative p-3 rounded-xl backdrop-blur-md border transition-all ${
                  isListening 
                    ? 'bg-gradient-to-r from-[#00C6A7]/20 to-[#46C9E3]/20 border-[#00C6A7]/30 shadow-[0_0_20px_rgba(0,198,167,0.3)]'
                    : 'bg-white/10 border-white/20 hover:bg-white/20'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isListening && (
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#00C6A7]/10 to-[#46C9E3]/10"
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
                <Mic className={`w-5 h-5 ${isListening ? 'text-[#00C6A7]' : 'text-white/80'}`} />
                {isListening && (
                  <motion.div
                    className="absolute -top-1 -right-1 w-3 h-3 bg-[#00C6A7] rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                )}
              </motion.button>
              
              {/* SDK Status */}
              <motion.div 
                className={`px-4 py-2 rounded-xl backdrop-blur-md border flex items-center gap-2 ${
                  isConnected 
                    ? 'bg-[#34D399]/10 border-[#34D399]/20' 
                    : 'bg-red-500/10 border-red-500/20'
                }`}
                whileHover={{ scale: 1.02 }}
              >
                <div className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-[#34D399]' : 'bg-red-500'
                }`} />
                <span className="text-sm font-medium text-white/80">
                  {isConnected ? 'Connected via RunAnywhere 🌐' : 'Disconnected'}
                </span>
              </motion.div>
              
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:bg-white/20 transition-all"
                >
                  Back to Dashboard
                </motion.button>
              </Link>
              
              {/* Devices Button */}
              <motion.button
                onClick={() => setShowDevicesModal(true)}
                className="p-3 rounded-xl backdrop-blur-md border bg-white/10 border-white/20 hover:bg-white/20 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link2 className="w-5 h-5 text-white/80" />
              </motion.button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent mb-4">
            ⚙️ AURA Settings
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Customize your AI experience. Every setting tunes the soul of your personal companion.
          </p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
        >
          {/* --- 1. Theme & Appearance Panel --- */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border ${
              currentTheme === 'dark' 
                ? 'bg-white/5 border-white/10' 
                : 'bg-white/80 border-white/20'
            } p-8 shadow-2xl`}
          >
            <div className="flex items-center gap-4 mb-8">
              <motion.div 
                className="p-3 rounded-2xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF]"
                whileHover={{ scale: 1.05, rotate: -5 }}
              >
                <Palette className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent">
                  🌓 Theme & Appearance
                </h2>
                <p className="text-sm text-white/60">Customize AURA's visual personality</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Theme Toggle (Unified) */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white/90 mb-1">Mode</p>
                  <p className="text-sm text-white/60">{currentTheme === 'dark' ? 'Dark' : 'Light'} Theme</p>
                </div>
                <motion.button
                  onClick={toggleTheme}
                  className={`relative w-16 h-8 rounded-full transition-all duration-300 ${
                    currentTheme === 'dark' 
                      ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]' 
                      : 'bg-gray-300'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{ x: currentTheme === 'dark' ? 32 : 2 }}
                    className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center"
                  >
                    {currentTheme === 'dark' ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                  </motion.div>
                </motion.button>
              </div>

              {/* Accent Color Selector */}
              <div>
                <p className="font-medium text-white/90 mb-3">Accent Color</p>
                <div className="flex gap-3">
                  {[
                    { name: 'teal', gradient: 'from-[#00C6A7] to-[#46C9E3]' },
                    { name: 'mint', gradient: 'from-[#34D399] to-[#10B981]' },
                    { name: 'gold', gradient: 'from-[#F59E0B] to-[#FBBF24]' },
                    { name: 'cyan', gradient: 'from-[#06B6D4] to-[#0891B2]' }
                  ].map((color) => (
                    <motion.button
                      key={color.name}
                      onClick={() => setAccentColor(color.name)}
                      className={`w-12 h-12 rounded-full bg-gradient-to-br ${color.gradient} relative overflow-hidden`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {accentColor === color.name && (
                        <motion.div
                          className="absolute inset-0 bg-white/20 rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      )}
                      {accentColor === color.name && (
                        <motion.div
                          className="absolute inset-2 border-2 border-white rounded-full"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 300 }}
                        />
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Glass Intensity Slider */}
              <div>
                <p className="font-medium text-white/90 mb-3">Glass Depth</p>
                <div className="relative">
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={glassIntensity}
                    onChange={(e) => setGlassIntensity(Number(e.target.value))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #00C6A7 0%, #00C6A7 ${glassIntensity}%, rgba(255,255,255,0.1) ${glassIntensity}%, rgba(255,255,255,0.1) 100%)`
                    }}
                  />
                  <div className="flex justify-between text-xs text-white/60 mt-2">
                    <span>Subtle</span>
                    <span>{glassIntensity}%</span>
                    <span>Deep</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* --- 2. Voice & Interaction Panel --- */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border ${
              currentTheme === 'dark' 
                ? 'bg-white/5 border-white/10' 
                : 'bg-white/80 border-white/20'
            } p-8 shadow-2xl`}
          >
            <div className="flex items-center gap-4 mb-8">
              <motion.div 
                className="p-3 rounded-2xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF]"
                whileHover={{ scale: 1.05, rotate: -5 }}
              >
                <Mic className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent">
                  🎤 Voice & Interaction
                </h2>
                <p className="text-sm text-white/60">Tune AURA's voice and awareness</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Wake Word Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white/90 mb-1">Wake Word</p>
                  <p className="text-sm text-white/60">"Hey AURA" activation</p>
                </div>
                <motion.button
                  onClick={toggleVoice}
                  className={`relative w-16 h-8 rounded-full transition-all duration-300 ${
                    isListening 
                      ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]' 
                      : 'bg-white/20'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{ x: isListening ? 32 : 2 }}
                    className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center"
                  >
                    {isListening && (
                      <motion.div
                        className="w-2 h-2 bg-[#00C6A7] rounded-full"
                        animate={{ scale: [1, 1.5, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    )}
                  </motion.div>
                </motion.button>
              </div>

              {/* Voice Style Selector */}
              <div>
                <p className="font-medium text-white/90 mb-3">Voice Style</p>
                <motion.div 
                  className="relative"
                  whileHover={{ scale: 1.02 }}
                >
                  <select className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white backdrop-blur-xl appearance-none pr-10">
                    <option className='bg-gray-900'>Friendly</option>
                    <option className='bg-gray-900'>Professional</option>
                    <option className='bg-gray-900'>Calm</option>
                    <option className='bg-gray-900'>Energetic</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/60 pointer-events-none" />
                </motion.div>
              </div>

              {/* Voice Pitch Control */}
              <div>
                <p className="font-medium text-white/90 mb-3">Voice Pitch</p>
                <div className="relative">
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    defaultValue="1"
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-white/60 mt-2">
                    <span>Deep</span>
                    <span>Normal</span>
                    <span>High</span>
                  </div>
                </div>
              </div>

              {/* Voice Waveform Visualization */}
              <AnimatePresence>
                {isListening && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10"
                  >
                    <p className="text-sm text-white/60 mb-3">Voice Activity</p>
                    <div className="flex items-center justify-center h-16">
                      {[...Array(20)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-1 mx-0.5 bg-gradient-to-t from-[#00C6A7] to-[#1E90FF] rounded-full"
                          // Use voiceIntensity state for dynamic height simulation
                          animate={{
                            height: isListening ? (voiceIntensity / 100) * 40 + 20 : 20,
                            opacity: isListening ? [0.3, 1, 0.3] : 0.3
                          }}
                          transition={{
                            duration: 0.5 + Math.random() * 0.5,
                            repeat: Infinity,
                            delay: i * 0.05
                          }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Test Voice Button */}
              <motion.button
                onClick={() => handleVoiceCommand('test voice')}
                className="w-full p-4 rounded-xl bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white font-medium shadow-lg"
                whileHover={{ scale: 1.02, boxShadow: '0 20px 40px rgba(0, 198, 167, 0.3)' }}
                whileTap={{ scale: 0.98 }}
              >
                Test Voice
              </motion.button>
            </div>
          </motion.div>

          {/* --- 3. Notifications Panel --- */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border ${
              currentTheme === 'dark' 
                ? 'bg-white/5 border-white/10' 
                : 'bg-white/80 border-white/20'
            } p-8 shadow-2xl`}
          >
            <div className="flex items-center gap-4 mb-8">
              <motion.div 
                className="p-3 rounded-2xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF]"
                whileHover={{ scale: 1.05, rotate: 5 }}
              >
                <Bell className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent">
                  🔔 Notifications & Sync Alerts
                </h2>
                <p className="text-sm text-white/60">Manage your notification preferences</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Task Reminders */}
              <motion.div 
                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                whileHover={{ borderColor: 'rgba(0, 198, 167, 0.3)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] flex items-center justify-center">
                    <CheckSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">Task Reminders</p>
                    <p className="text-sm text-white/60">Get notified about upcoming tasks</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => toggleNotification('taskReminders')}
                  className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
                    notifications.taskReminders 
                      ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]' 
                      : 'bg-white/20'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{ x: notifications.taskReminders ? 24 : 2 }}
                    className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-lg"
                  />
                </motion.button>
              </motion.div>

              {/* Email Summaries */}
              <motion.div 
                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                whileHover={{ borderColor: 'rgba(0, 198, 167, 0.3)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] flex items-center justify-center">
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">Email Summaries</p>
                    <p className="text-sm text-white/60">Daily digest of your activities</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => toggleNotification('emailSummaries')}
                  className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
                    notifications.emailSummaries 
                      ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]' 
                      : 'bg-white/20'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{ x: notifications.emailSummaries ? 24 : 2 }}
                    className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-lg"
                  />
                </motion.button>
              </motion.div>

              {/* SDK Push Notifications */}
              <motion.div 
                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                whileHover={{ borderColor: 'rgba(0, 198, 167, 0.3)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] flex items-center justify-center">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">SDK Push Notifications</p>
                    <p className="text-sm text-white/60">Cross-device sync alerts</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => toggleNotification('sdkPush')}
                  className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
                    notifications.sdkPush 
                      ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]' 
                      : 'bg-white/20'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{ x: notifications.sdkPush ? 24 : 2 }}
                    className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-lg"
                  />
                </motion.button>
              </motion.div>

              {/* Voice Alerts */}
              <motion.div 
                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                whileHover={{ borderColor: 'rgba(0, 198, 167, 0.3)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] flex items-center justify-center">
                    <Volume2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white/90">Voice Alerts</p>
                    <p className="text-sm text-white/60">Spoken notifications</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => toggleNotification('voiceAlerts')}
                  className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
                    notifications.voiceAlerts 
                      ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]' 
                      : 'bg-white/20'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{ x: notifications.voiceAlerts ? 24 : 2 }}
                    className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-lg"
                  />
                </motion.button>
              </motion.div>

              {/* SDK Connection Animation */}
              <AnimatePresence>
                {notifications.sdkPush && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 p-4 rounded-xl bg-gradient-to-r from-[#00C6A7]/20 to-[#1E90FF]/20 border border-[#00C6A7]/30"
                  >
                    <div className="flex items-center gap-3">
                      <motion.div
                        className="w-3 h-3 bg-[#00C6A7] rounded-full"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                      <p className="text-sm text-[#00C6A7]">SDK Sync Active</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* --- 4. Profile Settings Panel --- */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border ${
              currentTheme === 'dark' 
                ? 'bg-white/5 border-white/10' 
                : 'bg-white/80 border-white/20'
            } p-8 shadow-2xl`}
          >
            <div className="flex items-center gap-4 mb-8">
              <motion.div 
                className="p-3 rounded-2xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF]"
                whileHover={{ scale: 1.05, rotate: 5 }}
              >
                <User className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent">
                  👤 Profile Settings
                </h2>
                <p className="text-sm text-white/60">Manage your personal information</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Avatar Ring */}
              <div className="flex justify-center mb-6">
                <motion.div 
                  className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] p-1"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-[#00C6A7]/30"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  />
                </motion.div>
              </div>

              {/* Username */}
              <div>
                <p className="font-medium text-white/90 mb-2">Username</p>
                <motion.input
                  type="text"
                  defaultValue="Aura User"
                  className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white backdrop-blur-xl focus:border-[#00C6A7] focus:outline-none transition-colors"
                  whileFocus={{ scale: 1.02 }}
                />
              </div>

              {/* Email */}
              <div>
                <p className="font-medium text-white/90 mb-2">Email</p>
                <motion.input
                  type="email"
                  defaultValue="user@aura.ai"
                  className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white backdrop-blur-xl focus:border-[#00C6A7] focus:outline-none transition-colors"
                  whileFocus={{ scale: 1.02 }}
                />
              </div>

              {/* Password */}
              <div>
                <p className="font-medium text-white/90 mb-2">Password</p>
                <motion.input
                  type="password"
                  defaultValue="••••••••"
                  className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white backdrop-blur-xl focus:border-[#00C6A7] focus:outline-none transition-colors"
                  whileFocus={{ scale: 1.02 }}
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <motion.button
                  className="p-4 rounded-xl bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white font-medium shadow-lg"
                  whileHover={{ scale: 1.02, boxShadow: '0 20px 40px rgba(0, 198, 167, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                >
                  Update Info
                </motion.button>

                <motion.button
                  className="p-4 rounded-xl bg-white/10 border border-white/20 text-white font-medium backdrop-blur-xl"
                  whileHover={{ 
                    scale: 1.02, 
                    borderColor: 'rgba(239, 68, 68, 0.5)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)'
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  Logout
                </motion.button>
              </div>
            </div>
          </motion.div>
          
          {/* --- Global Save Button --- */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="lg:col-span-2 w-full py-4 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white font-bold text-lg hover:shadow-2xl transition-all flex items-center justify-center gap-3"
          >
            <Check className="w-6 h-6" />
            Save All Settings
          </motion.button>
        </motion.div>
      </div>
      
      {/* --- Devices Modal --- */}
      <AnimatePresence>
        {showDevicesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDevicesModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`rounded-3xl backdrop-blur-xl border p-8 max-w-md w-full ${
                currentTheme === 'dark'
                  ? 'bg-white/5 border-white/10'
                  : 'bg-white/80 border-white/20'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent">
                  Linked Devices
                </h3>
                <motion.button
                  onClick={() => setShowDevicesModal(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-5 h-5 text-white/60" />
                </motion.button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/10 border border-white/20">
                  <Monitor className="w-8 h-8 text-[#00C6A7]" />
                  <div className="flex-1">
                    <p className="font-medium text-white/90">Web Browser</p>
                    <p className="text-sm text-white/60">Chrome - Windows 11</p>
                  </div>
                  <div className="w-2 h-2 bg-[#00C6A7] rounded-full animate-pulse" />
                </div>

                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/10 border border-white/20">
                  <Smartphone className="w-8 h-8 text-[#00C6A7]" />
                  <div className="flex-1">
                    <p className="font-medium text-white/90">Mobile Device</p>
                    <p className="text-sm text-white/60">iPhone 15 Pro</p>
                  </div>
                  <div className="w-2 h-2 bg-[#00C6A7] rounded-full animate-pulse" />
                </div>
              </div>

              <motion.button
                className="w-full mt-6 p-4 rounded-xl bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white font-medium shadow-lg"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Add New Device
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}