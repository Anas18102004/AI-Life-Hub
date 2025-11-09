'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Mic, Search, Volume2, Sparkles, TrendingUp, CheckCircle2, Link2, Wifi, Smartphone, Zap, Clock, Calendar, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useInsights } from '@/hooks/useInsights';
import AuraOrb from '@/components/AuraOrb';
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Enhanced data for immersive visualization
const productivityData = [
  { day: 'Mon', score: 75, energy: 82, focus: 78 },
  { day: 'Tue', score: 82, energy: 88, focus: 85 },
  { day: 'Wed', score: 78, energy: 75, focus: 80 },
  { day: 'Thu', score: 88, energy: 92, focus: 87 },
  { day: 'Fri', score: 92, energy: 95, focus: 90 },
  { day: 'Sat', score: 65, energy: 70, focus: 68 },
  { day: 'Sun', score: 58, energy: 62, focus: 55 },
];

const taskDistribution = [
  { name: 'Completed', value: 47, color: '#34D399' },
  { name: 'In Progress', value: 23, color: '#00C6A7' },
  { name: 'Planning', value: 18, color: '#46C9E3' },
  { name: 'Pending', value: 12, color: '#F59E0B' },
];

const activityData = [
  { category: 'Deep Work', hours: 25, color: '#00C6A7' },
  { category: 'Meetings', hours: 12, color: '#46C9E3' },
  { category: 'Communication', hours: 8, color: '#34D399' },
  { category: 'Planning', hours: 5, color: '#F59E0B' },
];

export default function InsightsPage() {
  const { theme } = useTheme();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Real-time WebSocket connection for AI chat integration
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const { shouldRefresh } = useInsights(userId || undefined);
  
  // Show notification when AI requests insights
  useEffect(() => {
    if (shouldRefresh) {
      console.log('✨ AI requested insights refresh!');
      // You can add a toast notification here or trigger animations
    }
  }, [shouldRefresh]);

  // SDK Widgets Data
  const sdkWidgets = [
    {
      title: "Synced Devices",
      value: "2",
      subtitle: "Mobile & Desktop",
      status: "connected"
    },
    {
      title: "SDK Uptime",
      value: "99.9%",
      subtitle: "Last 7 days",
      status: "connected"
    },
    {
      title: "Last Mobile Sync",
      value: "1 hour ago",
      subtitle: "Real-time sync",
      status: "connected"
    },
    {
      title: "Connected Apps",
      value: "6",
      subtitle: "All integrations active",
      status: "connected"
    }
  ];
  const [searchQuery, setSearchQuery] = useState('');

  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false);
      }, 3000);
    }
  };

  const handleSummarize = () => {
    setIsSpeaking(true);
    // Simulate TTS with AURA orb animation
    setTimeout(() => {
      setIsSpeaking(false);
    }, 5000);
  };

  const handleVoiceCommand = (command?: string) => {
    if (command) {
      // Mock voice command processing
      if (command.includes('summarize') || command.includes('summary')) {
        handleSummarize();
      }
      // Add more voice commands as needed
    } else {
      // Default voice command behavior
      setIsListening(true);
      
      // Mock voice recognition
      setTimeout(() => {
        setIsListening(false);
        // Simulate voice command response
        setIsSpeaking(true);
        setTimeout(() => {
          setIsSpeaking(false);
        }, 3000);
      }, 2000);
    }
  };

  return (
    <div className={`min-h-screen relative overflow-hidden ${theme === 'dark' ? 'bg-gradient-to-br from-[#0E1217] to-[#101820]' : 'bg-gradient-to-br from-[#F8FAFC] to-[#E8F0FF]'}`}>
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all duration-300">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-sm font-medium">Dashboard</span>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-white/10 border border-white/20">📊 Insights</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Ambient Background Effects */}
      <div className="fixed inset-0 z-0">
        {/* Dynamic gradient waves */}
        <motion.div
          className={`absolute inset-0 bg-gradient-to-br ${
            theme === 'dark' 
              ? 'from-[#0E1217] via-[#101820] to-[#0E1217]' 
              : 'from-[#F8FAFC] via-[#E8F0FF] to-[#F8FAFC]'
          }`}
          animate={{ 
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        
        {/* Floating teal particles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute w-2 h-2 rounded-full ${
              theme === 'dark' 
                ? 'bg-gradient-to-r from-[#00C6A7] to-[#46C9E3]' 
                : 'bg-gradient-to-r from-[#00BFA0] to-[#46C9E3]'
            } opacity-20`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.random() * 40 - 20, 0],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 8 + Math.random() * 4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: Math.random() * 2,
            }}
          />
        ))}
        
        {/* Flow lines */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute h-px w-full ${
              theme === 'dark' ? 'bg-gradient-to-r from-transparent via-[#00C6A7] to-transparent' : 'bg-gradient-to-r from-transparent via-[#00BFA0] to-transparent'
            } opacity-10`}
            style={{
              top: `${20 + i * 15}%`,
            }}
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 15 + i * 2,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient waves */}
        <motion.div 
          className={`w-full h-full opacity-5 ${theme === 'dark' ? 'bg-gradient-to-tr from-[#00C6A7] to-[#46C9E3]' : 'bg-gradient-to-tr from-[#00C6A7]/50 to-[#46C9E3]/50'}`}
          animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
        />
        
        {/* Floating particles */}
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${theme === 'dark' ? 'bg-teal-400/10' : 'bg-teal-300/10'}`}
            style={{
              width: Math.random() * 8 + 4,
              height: Math.random() * 8 + 4,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: Math.random() * 6 + 4,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}

        {/* Flow lines between charts */}
        <svg className="absolute inset-0 w-full h-full opacity-10">
          <defs>
            <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00C6A7" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#1E90FF" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          {[...Array(5)].map((_, i) => (
            <motion.path
              key={i}
              d={`M${Math.random() * 100},${Math.random() * 100} Q${Math.random() * 100},${Math.random() * 100} ${Math.random() * 100},${Math.random() * 100}`}
              stroke="url(#flowGradient)"
              strokeWidth="1"
              fill="none"
              animate={{
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: Math.random() * 4 + 3,
                repeat: Infinity,
              }}
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header Bar */}
        <header className={`p-4 backdrop-blur-xl ${theme === 'dark' ? 'bg-black/5 border-b border-white/10' : 'bg-white/5 border-b border-black/10'} relative`}>
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#00C6A7] to-transparent" />
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <motion.h1 
              className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              📈 Your Week with AURA
            </motion.h1>
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className={`flex items-center px-4 py-2 rounded-full backdrop-blur-md border ${theme === 'dark' ? 'border-white/20 bg-white/5' : 'border-black/20 bg-black/5'} focus-within:border-[#00C6A7]/50 focus-within:shadow-[0_0_15px_rgba(0,198,167,0.25)] transition-all`}>
                <Search className={`h-5 w-5 ${theme === 'dark' ? 'text-white/60' : 'text-gray-500'}`} />
                <input 
                  type="text" 
                  placeholder="Search insights..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`bg-transparent outline-none pl-2 text-sm w-48 ${theme === 'dark' ? 'text-white placeholder-white/50' : 'text-gray-800 placeholder-gray-500'}`}
                />
              </div>
              {/* Mic Button */}
              <motion.button 
                onClick={toggleVoice}
                className={`p-3 rounded-full backdrop-blur-md ${isListening ? 'bg-gradient-to-r from-[#00C6A7]/30 to-[#1E90FF]/30 shadow-[0_0_20px_rgba(0,198,167,0.3)]' : `${theme === 'dark' ? 'bg-white/5 border border-white/20' : 'bg-black/5 border border-black/20'}`}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Mic className={`h-5 w-5 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`} />
              </motion.button>
              {/* SDK Connection Indicator */}
              <div className={`px-3 py-2 rounded-full backdrop-blur-md bg-[#34D399]/10 border border-[#34D399]/20 flex items-center space-x-2`}>
                <Wifi className="h-4 w-4 text-[#34D399]" />
                <span className={`text-sm text-[#34D399] ${theme === 'dark' ? '' : 'font-medium'}`}>Synced via RunAnywhere 🌐</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Enhanced Stat Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8 max-w-7xl mx-auto">
          {/* Productivity Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
            whileHover={{ 
              scale: 1.03, 
              boxShadow: '0 0 30px rgba(0, 198, 167, 0.2)',
              borderColor: 'rgba(0, 198, 167, 0.4)'
            }}
            className={`glass p-6 rounded-3xl border cursor-pointer transition-all duration-300 backdrop-blur-md ${
              theme === 'dark' 
                ? 'bg-white/5 border-white/10 hover:border-white/30' 
                : 'bg-white/80 border-black/10 hover:border-black/30'
            } hover:shadow-[0_0_30px_rgba(0,198,167,0.3)] hover:-translate-y-1 relative overflow-hidden`}
          >
            {/* Gradient glow background */}
            <motion.div 
              className="absolute inset-0 opacity-0"
              style={{ background: 'linear-gradient(135deg, rgba(0, 198, 167, 0.1), transparent)' }}
              whileHover={{ opacity: 0.3 }}
              transition={{ duration: 0.3 }}
            />
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00C6A7] to-[#46C9E3] flex items-center justify-center shadow-[0_0_20px_rgba(0,198,167,0.3)]"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <TrendingUp className="w-7 h-7 text-white" />
                </motion.div>
                <div>
                  <p className={`text-sm ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`}>Productivity Score</p>
                  <motion.p 
                    className="text-3xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#46C9E3] bg-clip-text text-transparent"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    86%
                  </motion.p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-[#34D399]"
                />
                <span className={`${theme === 'dark' ? 'text-[#34D399]' : 'text-green-600'} font-medium`}>↑ 12% from last week</span>
              </div>
            </div>
          </motion.div>

          {/* Tasks Completed Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
            whileHover={{ 
              scale: 1.03, 
              boxShadow: '0 0 30px rgba(52, 211, 153, 0.2)',
              borderColor: 'rgba(52, 211, 153, 0.4)'
            }}
            className={`glass p-6 rounded-3xl border cursor-pointer transition-all duration-300 backdrop-blur-md ${
              theme === 'dark' 
                ? 'bg-white/5 border-white/10 hover:border-white/30' 
                : 'bg-white/80 border-black/10 hover:border-black/30'
            } hover:shadow-[0_0_30px_rgba(52,211,153,0.3)] hover:-translate-y-1 relative overflow-hidden`}
          >
            <motion.div 
              className="absolute inset-0 opacity-0"
              style={{ background: 'linear-gradient(135deg, rgba(52, 211, 153, 0.1), transparent)' }}
              whileHover={{ opacity: 0.3 }}
              transition={{ duration: 0.3 }}
            />
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#34D399] to-[#10B981] flex items-center justify-center shadow-[0_0_20px_rgba(52,211,153,0.3)]"
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <CheckCircle2 className="w-7 h-7 text-white" />
                </motion.div>
                <div>
                  <p className={`text-sm ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`}>Tasks Completed</p>
                  <motion.p 
                    className="text-3xl font-bold bg-gradient-to-r from-[#34D399] to-[#10B981] bg-clip-text text-transparent"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    47
                  </motion.p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className={theme === 'dark' ? 'text-white/70' : 'text-gray-600'}>15% improvement</span>
              </div>
            </div>
          </motion.div>

          {/* Active Integrations Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
            whileHover={{ 
              scale: 1.03, 
              boxShadow: '0 0 30px rgba(70, 201, 227, 0.2)',
              borderColor: 'rgba(70, 201, 227, 0.4)'
            }}
            className={`glass p-6 rounded-3xl border cursor-pointer transition-all duration-300 backdrop-blur-md ${
              theme === 'dark' 
                ? 'bg-white/5 border-white/10 hover:border-white/30' 
                : 'bg-white/80 border-black/10 hover:border-black/30'
            } hover:shadow-[0_0_30px_rgba(70,201,227,0.3)] hover:-translate-y-1 relative overflow-hidden`}
          >
            <motion.div 
              className="absolute inset-0 opacity-0"
              style={{ background: 'linear-gradient(135deg, rgba(70, 201, 227, 0.1), transparent)' }}
              whileHover={{ opacity: 0.3 }}
              transition={{ duration: 0.3 }}
            />
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#46C9E3] to-[#1E90FF] flex items-center justify-center shadow-[0_0_20px_rgba(70,201,227,0.3)]"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                >
                  <Link2 className="w-7 h-7 text-white" />
                </motion.div>
                <div>
                  <p className={`text-sm ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`}>Active Integrations</p>
                  <motion.p 
                    className="text-3xl font-bold bg-gradient-to-r from-[#46C9E3] to-[#1E90FF] bg-clip-text text-transparent"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                  >
                    6
                  </motion.p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className={theme === 'dark' ? 'text-white/70' : 'text-gray-600'}>Synced across devices</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Enhanced Chart Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8 max-w-7xl mx-auto">
          {/* Enhanced Productivity Trend Chart */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
            className={`glass p-6 rounded-3xl border backdrop-blur-md ${theme === 'dark' ? 'bg-white/5 border-white/20' : 'bg-white/80 border-black/20'} relative overflow-hidden`}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                Weekly Productivity Flow
              </h2>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              >
                <BarChart3 className={`w-6 h-6 ${theme === 'dark' ? 'text-white/60' : 'text-gray-600'}`} />
              </motion.div>
            </div>
            
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productivityData}>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} 
                />
                <XAxis 
                  dataKey="day" 
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)'} 
                  fontSize={12}
                />
                <YAxis 
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)'} 
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? 'rgba(14, 18, 23, 0.9)' : 'rgba(248, 250, 252, 0.9)',
                    border: `1px solid ${theme === 'dark' ? 'rgba(0, 198, 167, 0.3)' : 'rgba(0, 198, 167, 0.2)'}`,
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    color: theme === 'dark' ? '#EAF2F8' : '#121416',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="url(#productivityGradient)"
                  strokeWidth={3}
                  dot={{ fill: '#00C6A7', r: 6, strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8, stroke: '#00C6A7', strokeWidth: 2, fill: '#fff' }}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="url(#energyGradient)"
                  strokeWidth={2}
                  dot={{ fill: '#46C9E3', r: 4, strokeWidth: 1, stroke: '#fff' }}
                  strokeDasharray="5 5"
                />
                <defs>
                  <linearGradient id="productivityGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#00C6A7" />
                    <stop offset="100%" stopColor="#46C9E3" />
                  </linearGradient>
                  <linearGradient id="energyGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#46C9E3" />
                    <stop offset="100%" stopColor="#1E90FF" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Enhanced Task Distribution Chart */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
            className={`glass p-6 rounded-3xl border ${theme === 'dark' ? 'border-white/20' : 'border-black/20'} relative overflow-hidden`}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                Task Distribution
              </h2>
              <motion.div
                animate={{ rotate: [0, -360] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              >
                <PieChartIcon className={`w-6 h-6 ${theme === 'dark' ? 'text-white/60' : 'text-gray-600'}`} />
              </motion.div>
            </div>
            
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {taskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? 'rgba(14, 18, 23, 0.9)' : 'rgba(248, 250, 252, 0.9)',
                    border: `1px solid ${theme === 'dark' ? 'rgba(0, 198, 167, 0.3)' : 'rgba(0, 198, 167, 0.2)'}`,
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    color: theme === 'dark' ? '#EAF2F8' : '#121416',
                  }}
                />
                <Legend 
                  wrapperStyle={{ color: theme === 'dark' ? '#EAF2F8' : '#121416' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Activity Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass p-6 rounded-3xl mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Time Breakdown (This Week)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="category" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Bar dataKey="hours" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6C63FF" />
                  <stop offset="100%" stopColor="#46C9E3" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Enhanced AI Summary Panel */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
          className={`glass p-8 rounded-3xl border ${theme === 'dark' ? 'border-white/20' : 'border-black/20'} max-w-7xl mx-auto`}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} mb-2`}>
                🧠 AURA's Weekly Reflection
              </h2>
              <p className={theme === 'dark' ? 'text-white/70' : 'text-gray-600'}>
                Here is your personalized AI-generated summary
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSummarize}
              disabled={isSpeaking}
              className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-semibold transition-all backdrop-blur-md ${
                isSpeaking
                  ? 'bg-gradient-to-br from-[#34D399] to-[#10B981] text-white animate-pulse shadow-[0_0_20px_rgba(52,211,153,0.5)]'
                  : 'bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] text-white hover:shadow-[0_0_30px_rgba(0,198,167,0.4)]'
              }`}
            >
              <Volume2 className="w-5 h-5" />
              {isSpeaking ? 'Playing Summary...' : 'Play Summary 🔊'}
            </motion.button>
          </div>

          <div className={`p-6 rounded-2xl ${theme === 'dark' ? 'bg-white/5 border border-white/10' : 'bg-black/5 border border-black/10'} relative overflow-hidden`}>
            <div className="flex items-start gap-4">
              <motion.div 
                className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(0,198,167,0.4)]"
                animate={{ scale: isSpeaking ? [1, 1.1, 1] : 1 }}
                transition={{ duration: 1, repeat: isSpeaking ? Infinity : 0 }}
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
              <div className="flex-1">
                <motion.p 
                  className={`leading-relaxed mb-4 ${theme === 'dark' ? 'text-white/90' : 'text-gray-800'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <strong>You've achieved 92% task consistency this week with increased focus between 9 AM–12 PM.</strong> 
                  Your energy levels are optimal midweek. Consider scheduling creative tasks for Tuesdays.
                </motion.p>
                <motion.p 
                  className={`leading-relaxed mb-4 ${theme === 'dark' ? 'text-white/90' : 'text-gray-800'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  Friday emerged as your peak performance day with a productivity score of 92%. 
                  Your deep work sessions averaged 25 hours this week, showing excellent focus discipline.
                </motion.p>
                <motion.p 
                  className={`leading-relaxed ${theme === 'dark' ? 'text-white/90' : 'text-gray-800'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                >
                  <strong>Recommendation:</strong> Your meeting efficiency is improving. Try batching communication tasks 
                  between 2-4 PM when your focus naturally dips. Keep up the excellent work! 🚀
                </motion.p>
              </div>
            </div>
            
            {/* Gradient overlay for scroll fade */}
            <div className={`absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t ${theme === 'dark' ? 'from-[#0E1217] to-transparent' : 'from-[#F8FAFC] to-transparent'} pointer-events-none`} />
          </div>

          {isSpeaking && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex items-center gap-3 text-sm"
            >
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: ['8px', '24px', '8px'] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: i * 0.1,
                    }}
                    className={`w-1 bg-gradient-to-t ${theme === 'dark' ? 'from-[#00C6A7] to-[#46C9E3]' : 'from-[#00BFA0] to-[#46C9E3]'} rounded-full`}
                  />
                ))}
              </div>
              <span className={theme === 'dark' ? 'text-white/70' : 'text-gray-600'}>AURA is speaking your personalized insights...</span>
            </motion.div>
          )}
        </motion.div>

        {/* SDK-Linked Mini Widgets Footer */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
          className={`glass p-8 rounded-3xl border ${theme === 'dark' ? 'border-white/20' : 'border-black/20'} max-w-7xl mx-auto`}
        >
          <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'} mb-6`}>
            🌐 SDK Connection Status
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {sdkWidgets.map((widget, index) => (
              <motion.div
                key={index}
                className={`relative overflow-hidden p-4 rounded-2xl ${theme === 'dark' ? 'bg-white/5 border border-white/10' : 'bg-black/5 border border-black/10'} backdrop-blur-md`}
                whileHover={{ scale: 1.02, boxShadow: theme === 'dark' ? '0 0 20px rgba(0,198,167,0.2)' : '0 0 20px rgba(0,191,165,0.15)' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 + index * 0.1 }}
              >
                {/* Animated beam sweep effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full"
                  animate={{ translateX: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                />
                
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-1">
                    <motion.div
                      className={`w-2 h-2 rounded-full ${widget.status === 'connected' ? 'bg-gradient-to-r from-[#34D399] to-[#10B981]' : 'bg-gradient-to-r from-[#F59E0B] to-[#F97316]'}`}
                      animate={{ scale: widget.status === 'connected' ? [1, 1.2, 1] : 1 }}
                      transition={{ duration: 0.6, repeat: widget.status === 'connected' ? Infinity : 0 }}
                    />
                    <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white/90' : 'text-gray-800'}`}>
                      {widget.title}
                    </span>
                  </div>
                  <p className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                    {widget.value}
                  </p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-white/60' : 'text-gray-600'}`}>
                    {widget.subtitle}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* Connection status indicator */}
          <div className="mt-6 flex items-center justify-center gap-2">
            <motion.div
              className="w-3 h-3 rounded-full bg-gradient-to-r from-[#00C6A7] to-[#1E90FF]"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className={`text-sm ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`}>
              Connected via RunAnywhere SDK • Real-time sync active
            </span>
          </div>
        </motion.div>
        
        </div>
      </div>
    </div>
  );
}
