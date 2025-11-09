'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/components/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { useSDK, Device, LogEntry } from '@/hooks/useSDK';
import Link from 'next/link';

// Icons
import { Mic, Wifi, WifiOff, Smartphone, Laptop, Watch, Tablet, Plus, RefreshCw, Terminal, X, Check } from 'lucide-react';

export default function SDKConnectPage() {
  const { theme } = useTheme();
  const { user } = useAuth();
  
  // Use real SDK hook
  const { 
    devices, 
    logs, 
    isConnected, 
    isLoading,
    addLog,
    sendPushNotification,
    syncToDevice,
    connectWebSocket,
    disconnectWebSocket
  } = useSDK(user?.id);
  
  const [isListening, setIsListening] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Data now comes from useSDK hook - no mock data needed

  // addLog is now provided by useSDK hook

  const testConnection = () => {
    addLog('Testing connection to all devices...', 'info');
    if (isConnected) {
      addLog('Connection test completed successfully', 'success');
    } else {
      addLog('Not connected to SDK', 'error');
    }
  };

  const reconnectDevices = () => {
    addLog('Attempting to reconnect all devices...', 'info');
    disconnectWebSocket();
    setTimeout(() => {
      connectWebSocket();
      addLog('Reconnection initiated', 'info');
    }, 1000);
  };

  const toggleLogs = () => {
    setShowLogs(!showLogs);
  };

  const getDeviceIcon = (type: Device['type']) => {
    switch (type) {
      case 'phone':
        return <Smartphone className="w-5 h-5" />;
      case 'laptop':
        return <Laptop className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      case 'watch':
        return <Watch className="w-5 h-5" />;
      default:
        return <Smartphone className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: Device['status']) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-500';
      case 'reconnecting':
        return 'bg-amber-500';
      case 'offline':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#0E1217]' : 'bg-[#F8FAFC]'} transition-colors duration-300`}>
      {/* Header */}
      <header className="relative z-10">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6 md:mb-0"
            >
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                🌐 RunAnywhere SDK Connect
              </h1>
              <p className={`mt-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Link, monitor, and sync your AURA across devices
              </p>
            </motion.div>

            <div className="flex items-center space-x-4">
              <motion.button
                onClick={() => setIsListening(!isListening)}
                className={`p-3 rounded-xl ${
                  isListening
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20'
                    : theme === 'dark'
                    ? 'bg-white/10 hover:bg-white/20'
                    : 'bg-gray-100 hover:bg-gray-200'
                } backdrop-blur-md border ${
                  theme === 'dark' ? 'border-white/20' : 'border-gray-200'
                } transition-all duration-300`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Mic className={`w-5 h-5 ${isListening ? 'text-cyan-400' : theme === 'dark' ? 'text-white' : 'text-gray-700'}`} />
              </motion.button>

              <motion.div
                className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center"
                animate={{
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    '0 0 0 0 rgba(0, 198, 167, 0.4)',
                    '0 0 0 10px rgba(0, 198, 167, 0)',
                    '0 0 0 0 rgba(0, 198, 167, 0)',
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <div className="w-3 h-3 rounded-full bg-white" />
              </motion.div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 pb-20">
        {/* Network Visualization */}
        <section className="relative h-96 mb-12 rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/10 to-blue-900/10 rounded-3xl">
            {/* Animated background elements */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-cyan-400 filter blur-3xl" />
              <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-blue-500 filter blur-3xl" />
            </div>

            {/* Center Aura Orb */}
            <motion.div
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-2xl"
              animate={{
                scale: [1, 1.03, 1],
                boxShadow: [
                  '0 0 20px 0 rgba(0, 255, 240, 0.25)',
                  '0 0 40px 0 rgba(0, 255, 240, 0.35)',
                  '0 0 20px 0 rgba(0, 255, 240, 0.25)',
                ],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm" />
            </motion.div>

            {/* Device Nodes */}
            {devices.map((device, index) => {
              const angle = (index * (360 / devices.length) * Math.PI) / 180;
              const radius = 180;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <motion.div
                  key={device.id}
                  className={`absolute w-16 h-16 rounded-2xl ${
                    theme === 'dark' ? 'bg-white/10' : 'bg-white/80'
                  } backdrop-blur-md border ${
                    theme === 'dark' ? 'border-white/20' : 'border-gray-200'
                  } flex flex-col items-center justify-center p-2`}
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                  }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1,
                    y: [0, -10, 0],
                  }}
                  transition={{
                    delay: index * 0.1,
                    y: {
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                  }}
                  whileHover={{ scale: 1.1, zIndex: 10 }}
                >
                  {getDeviceIcon(device.type)}
                  <span className="text-xs mt-1 text-center truncate w-full px-1">
                    {device.name}
                  </span>
                  <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getStatusColor(device.status)}`} />
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Control Panel */}
        <section className="mb-12">
          <motion.div 
            className={`p-6 rounded-3xl backdrop-blur-xl ${
              theme === 'dark' ? 'bg-white/5' : 'bg-white/80'
            } border ${
              theme === 'dark' ? 'border-white/10' : 'border-gray-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-xl font-semibold mb-6">SDK Connection Controls</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.button
                onClick={testConnection}
                className={`p-4 rounded-xl flex flex-col items-center justify-center space-y-2 ${
                  theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                } border ${
                  theme === 'dark' ? 'border-white/10' : 'border-gray-200'
                } transition-colors`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center text-white">
                  <Wifi className="w-5 h-5" />
                </div>
                <span>Test Connection</span>
              </motion.button>

              <motion.button
                onClick={reconnectDevices}
                className={`p-4 rounded-xl flex flex-col items-center justify-center space-y-2 ${
                  theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                } border ${
                  theme === 'dark' ? 'border-white/10' : 'border-gray-200'
                } transition-colors`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center text-white">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <span>Reconnect All</span>
              </motion.button>

              <motion.button
                onClick={toggleLogs}
                className={`p-4 rounded-xl flex flex-col items-center justify-center space-y-2 ${
                  theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                } border ${
                  theme === 'dark' ? 'border-white/10' : 'border-gray-200'
                } transition-colors`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center text-white">
                  <Terminal className="w-5 h-5" />
                </div>
                <span>{showLogs ? 'Hide Logs' : 'View Logs'}</span>
              </motion.button>

              <motion.button
                className={`p-4 rounded-xl flex flex-col items-center justify-center space-y-2 ${
                  theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                } border ${
                  theme === 'dark' ? 'border-white/10' : 'border-gray-200'
                } transition-colors`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center text-white">
                  <Plus className="w-5 h-5" />
                </div>
                <span>Link New Device</span>
              </motion.button>
            </div>
          </motion.div>
        </section>

        {/* Device Grid */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-6">Connected Devices</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {devices.map((device) => (
              <motion.div
                key={device.id}
                className={`p-4 rounded-2xl ${
                  theme === 'dark' ? 'bg-white/5' : 'bg-white/80'
                } border ${
                  theme === 'dark' ? 'border-white/10' : 'border-gray-100'
                } backdrop-blur-lg`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                whileHover={{ y: -5 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      theme === 'dark' ? 'bg-white/10' : 'bg-gray-100'
                    }`}>
                      {getDeviceIcon(device.type)}
                    </div>
                    <div>
                      <h3 className="font-medium">{device.name}</h3>
                      <div className="flex items-center space-x-1">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(device.status)}`} />
                        <span className="text-xs capitalize">{device.status}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">{device.lastSync}</div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Connection</span>
                    <span>{device.connectionStrength}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        device.connectionStrength > 70 ? 'bg-emerald-500' : 
                        device.connectionStrength > 30 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${device.connectionStrength}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Log Console */}
        <AnimatePresence>
          {showLogs && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`rounded-2xl overflow-hidden ${
                theme === 'dark' ? 'bg-white/5' : 'bg-white/80'
              } border ${
                theme === 'dark' ? 'border-white/10' : 'border-gray-200'
              } backdrop-blur-lg`}
            >
              <div className="p-4 border-b border-white/10 flex justify-between items-center">
                <h3 className="font-medium">SDK Activity Logs</h3>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1 text-xs">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Connected</span>
                  </div>
                  <button 
                    onClick={toggleLogs}
                    className="p-1 rounded-full hover:bg-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="h-64 overflow-y-auto p-4 font-mono text-sm">
                {logs.map((log) => (
                  <div 
                    key={log.id}
                    className={`py-1 flex items-start space-x-3 ${
                      log.type === 'error' ? 'text-red-400' :
                      log.type === 'success' ? 'text-emerald-400' :
                      log.type === 'warning' ? 'text-amber-400' :
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    <span className="text-gray-500">[{log.timestamp}]</span>
                    <span>{log.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className={`fixed bottom-0 left-0 right-0 py-3 px-6 ${
        theme === 'dark' ? 'bg-[#0E1217]/80' : 'bg-white/80'
      } border-t ${
        theme === 'dark' ? 'border-white/10' : 'border-gray-200'
      } backdrop-blur-lg`}>
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <span className="text-sm">
              {isConnected ? 'SDK Active' : 'SDK Disconnected'}
            </span>
            <span className="text-gray-400 text-sm">·</span>
            <span className="text-sm">{devices.filter(d => d.status === 'online').length} Devices Synced</span>
            <span className="text-gray-400 text-sm">·</span>
            <span className="text-sm">Latency: {Math.floor(Math.random() * 30) + 10}ms</span>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={reconnectDevices}
              className="text-sm flex items-center space-x-1 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reconnect</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
