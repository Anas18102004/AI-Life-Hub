'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useTheme } from '@/components/ThemeProvider'
import { useIntegrations } from '@/hooks/useIntegrations'
import { Mic, Search, Plus, CheckCircle, XCircle, Wifi, Smartphone, Zap, Sparkles } from 'lucide-react'
import AuraOrb from '@/components/AuraOrb'

// Integration apps data
const integrationApps = [
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'Communication',
    color: '#EA4335',
    icon: '📧',
    description: 'Email automation and smart filtering',
    status: 'connected'
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Productivity',
    color: '#000000',
    icon: '📝',
    description: 'Knowledge base and project management',
    status: 'connected'
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Communication',
    color: '#4A154B',
    icon: '💬',
    description: 'Team communication and notifications',
    status: 'disconnected'
  },
  {
    id: 'drive',
    name: 'Google Drive',
    category: 'Cloud Storage',
    color: '#4285F4',
    icon: '📁',
    description: 'File storage and document management',
    status: 'connected'
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    category: 'Productivity',
    color: '#34A853',
    icon: '📅',
    description: 'Schedule management and event planning',
    status: 'connected'
  },
  {
    id: 'trello',
    name: 'Trello',
    category: 'Productivity',
    color: '#0079BF',
    icon: '🎯',
    description: 'Visual project management',
    status: 'disconnected'
  },
  {
    id: 'zoom',
    name: 'Zoom',
    category: 'Communication',
    color: '#2D8CFF',
    icon: '🎥',
    description: 'Video conferencing and meetings',
    status: 'connected'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Communication',
    color: '#25D366',
    icon: '📱',
    description: 'Instant messaging and calls',
    status: 'disconnected'
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Workspaces',
    color: '#333333',
    icon: '⚡',
    description: 'Code repository and collaboration',
    status: 'connected'
  }
]

const categories = ['All', 'Productivity', 'Communication', 'Cloud Storage', 'Workspaces']

const IntegrationsPage = () => {
  const { theme, toggleTheme } = useTheme()
  
  // Real-time WebSocket connection for AI chat integration
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const { requestedProvider, requestedAction } = useIntegrations(userId || undefined);
  
  // Handle AI integration requests
  useEffect(() => {
    if (requestedProvider && requestedAction) {
      console.log(`✨ AI requested: ${requestedAction} ${requestedProvider}`);
      // You can auto-open the OAuth modal or highlight the integration card
    }
  }, [requestedProvider, requestedAction]);
  const [isListening, setIsListening] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [integrations, setIntegrations] = useState(integrationApps)
  const [isConnecting, setIsConnecting] = useState<string | null>(null)
  const [hoveredApp, setHoveredApp] = useState<string | null>(null)
  const [connectedCount, setConnectedCount] = useState(0)
  const [syncTime, setSyncTime] = useState('2 minutes ago')

  useEffect(() => {
    setConnectedCount(integrations.filter(app => app.status === 'connected').length)
  }, [integrations])

  const toggleVoice = () => {
    setIsListening(!isListening)
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false)
      }, 3000)
    }
  }

  const handleConnect = (appId: string) => {
    setIsConnecting(appId)
    // Mock connection process
    setTimeout(() => {
      setIntegrations(prev => prev.map(app => 
        app.id === appId ? { ...app, status: 'connected' } : app
      ))
      setIsConnecting(null)
    }, 2000)
  }

  const handleDisconnect = (appId: string) => {
    setIntegrations(prev => prev.map(app => 
      app.id === appId ? { ...app, status: 'disconnected' } : app
    ))
  }

  const filteredApps = integrations.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || app.category === selectedCategory
    return matchesSearch && matchesCategory
  })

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
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-white/10 border border-white/20">🔗 Integrations</span>
            </div>
          </div>
        </div>
      </nav>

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

        {/* Flow lines between apps */}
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
              🔗 Integrations
            </motion.h1>
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className={`flex items-center px-4 py-2 rounded-full backdrop-blur-md border ${theme === 'dark' ? 'border-white/20 bg-white/5' : 'border-black/20 bg-black/5'} focus-within:border-[#00C6A7]/50 focus-within:shadow-[0_0_15px_rgba(0,198,167,0.25)] transition-all`}>
                <Search className={`h-5 w-5 ${theme === 'dark' ? 'text-white/60' : 'text-gray-500'}`} />
                <input 
                  type="text" 
                  placeholder="Find apps..." 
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
              {/* SDK Badge */}
              <div className={`px-3 py-2 rounded-full backdrop-blur-md bg-[#34D399]/10 border border-[#34D399]/20 flex items-center space-x-2`}>
                <Wifi className="h-4 w-4 text-[#34D399]" />
                <span className={`text-sm text-[#34D399] ${theme === 'dark' ? '' : 'font-medium'}`}>Connected via RunAnywhere 🌐</span>
              </div>
            </div>
          </div>
        </header>

        {/* Category Filters */}
        <div className="p-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-wrap gap-3 mb-8">
            {categories.map((category) => (
              <motion.button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full backdrop-blur-md border transition-all ${selectedCategory === category 
                  ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white shadow-[0_0_20px_rgba(0,198,167,0.3)]' 
                  : `${theme === 'dark' ? 'bg-white/5 border-white/20 text-white/80 hover:text-white' : 'bg-black/5 border-black/20 text-black/80 hover:text-black'}`}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {category}
              </motion.button>
            ))}
          </div>

          {/* Integration Grid */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {filteredApps.map((app, index) => (
              <motion.div
                key={app.id}
                className={`relative p-6 rounded-2xl backdrop-blur-2xl border ${theme === 'dark' ? 'bg-white/6 border-white/20' : 'bg-white/80 border-black/20'} overflow-hidden`}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ 
                  scale: 1.03, 
                  boxShadow: `0 0 30px ${app.color}20`,
                  borderColor: app.color + '40'
                }}
                onHoverStart={() => setHoveredApp(app.id)}
                onHoverEnd={() => setHoveredApp(null)}
              >
                {/* Gradient glow background */}
                <motion.div 
                  className="absolute inset-0 opacity-0"
                  style={{ background: `linear-gradient(135deg, ${app.color}10, transparent)` }}
                  animate={{ opacity: hoveredApp === app.id ? 0.3 : 0 }}
                  transition={{ duration: 0.3 }}
                />
                
                {/* App Icon */}
                <motion.div 
                  className="text-4xl mb-4"
                  animate={{ rotate: hoveredApp === app.id ? [0, 5, -5, 0] : 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {app.icon}
                </motion.div>
                
                <h3 className={`text-xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{app.name}</h3>
                <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`}>{app.description}</p>
                
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 rounded-full text-xs ${app.status === 'connected' ? 'bg-[#34D399]/20 text-[#34D399]' : 'bg-gray-500/20 text-gray-400'}`}>
                    {app.status === 'connected' ? '✅ Synced' : '❌ Disconnected'}
                  </span>
                  
                  <AnimatePresence mode="wait">
                    {app.status === 'disconnected' ? (
                      <motion.button
                        key="connect"
                        onClick={() => handleConnect(app.id)}
                        className="px-4 py-2 rounded-full bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white text-sm"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={isConnecting === app.id}
                      >
                        {isConnecting === app.id ? 'Connecting...' : 'Connect'}
                      </motion.button>
                    ) : (
                      <motion.button
                        key="disconnect"
                        onClick={() => handleDisconnect(app.id)}
                        className="px-4 py-2 rounded-full bg-red-500/20 text-red-400 text-sm"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Disconnect
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Connection beam animation */}
                <AnimatePresence>
                  {isConnecting === app.id && (
                    <motion.div
                      className="absolute inset-0 rounded-2xl"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-[#00C6A7]/30 to-[#1E90FF]/30 rounded-2xl animate-pulse" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>

          {/* Connection Status Cards */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            {[
              { title: 'Connected Apps', value: connectedCount, icon: '🚀', color: '#34D399' },
              { title: 'Active Syncs', value: connectedCount, icon: '⚡', color: '#00C6A7' },
              { title: 'Last SDK Sync', value: syncTime, icon: '🕐', color: '#1E90FF' },
              { title: 'Mobile Devices', value: 2, icon: '📱', color: '#F59E0B' }
            ].map((stat, index) => (
              <motion.div
                key={stat.title}
                className={`p-4 rounded-xl backdrop-blur-md border ${theme === 'dark' ? 'bg-white/5 border-white/20' : 'bg-white/60 border-black/20'} relative overflow-hidden`}
                whileHover={{ 
                  scale: 1.02,
                  boxShadow: `0 0 20px ${stat.color}30`
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-70">{stat.title}</p>
                    <motion.p 
                      className="text-2xl font-bold"
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {stat.value}
                    </motion.p>
                  </div>
                  <div className="text-2xl">{stat.icon}</div>
                </div>
                <motion.div 
                  className="absolute inset-0 rounded-xl"
                  style={{ background: `linear-gradient(135deg, ${stat.color}10, transparent)` }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Floating AURA Orb */}
        <div className="fixed bottom-8 right-8">
          <motion.div
            className="relative"
            animate={{ 
              scale: [0.98, 1.02, 0.98],
              rotate: [0, 1, -1, 0]
            }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <AuraOrb size={80} isListening={isListening} />
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(0,198,167,0.2) 0%, transparent 70%)' }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </motion.div>
        </div>

        {/* Voice Command Tooltip */}
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm"
            >
              Listening for commands... Try "Connect Slack" or "Show all apps"
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default IntegrationsPage
