'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mic, Edit, Save, Eye, EyeOff, Smartphone, 
  Link as LinkIcon, Settings, Palette, Bell, Check, X,
  Volume2, Wifi, ArrowRight, Plus, Smartphone as DeviceIcon,
  Laptop, Tablet, Watch, Headphones, ChevronDown
} from 'lucide-react';
import Link from 'next/link';
import { useTheme } from '@/components/ThemeProvider';

// Types
type Device = {
  id: string;
  name: string;
  type: 'phone' | 'laptop' | 'tablet' | 'watch' | 'other';
  lastActive: string;
  isActive: boolean;
};

type ProfileData = {
  name: string;
  email: string;
  role: string;
  membership: 'Free' | 'Pro' | 'Enterprise';
  avatar: string;
};

export default function ProfilePage() {
  const { theme: currentTheme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: 'Mohammad',
    email: 'mohammad@aura.ai',
    role: 'AI Engineer',
    membership: 'Pro',
    avatar: '/default-avatar.png',
  });

  const [devices, setDevices] = useState<Device[]>([
    { id: '1', name: 'Samsung Galaxy S24', type: 'phone', lastActive: '5 mins ago', isActive: true },
    { id: '2', name: 'MacBook Pro 16\"', type: 'laptop', lastActive: '2 hours ago', isActive: false },
  ]);

  const [formData, setFormData] = useState({
    name: profileData.name,
    email: profileData.email,
    password: '••••••••',
    role: profileData.role,
  });

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save profile changes
  const handleSave = () => {
    setProfileData({
      ...profileData,
      name: formData.name,
      email: formData.email,
      role: formData.role,
    });
    setIsEditing(false);
    // Show success toast/notification
  };

  // Toggle device connection
  const toggleDeviceConnection = (deviceId: string) => {
    setDevices(devices.map(device => 
      device.id === deviceId 
        ? { ...device, isActive: !device.isActive } 
        : device
    ));
  };

  // Get device icon based on type
  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'phone': return <Smartphone className="w-5 h-5" />;
      case 'laptop': return <Laptop className="w-5 h-5" />;
      case 'tablet': return <Tablet className="w-5 h-5" />;
      case 'watch': return <Watch className="w-5 h-5" />;
      default: return <DeviceIcon className="w-5 h-5" />;
    }
  };

  return (
    <div className={`min-h-screen relative overflow-hidden ${
      currentTheme === 'dark' 
        ? 'bg-gradient-to-br from-[#0E1217] to-[#101820]' 
        : 'bg-gradient-to-br from-[#F8FAFC] to-[#E8F0FF]'
    }`}>
      {/* Ambient Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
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
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] bg-clip-text text-transparent">
                👤 My Profile
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <motion.button
                onClick={() => setIsListening(!isListening)}
                className={`p-3 rounded-xl backdrop-blur-md border transition-all ${
                  isListening 
                    ? 'bg-gradient-to-r from-[#00C6A7]/20 to-[#46C9E3]/20 border-[#00C6A7]/30 shadow-[0_0_20px_rgba(0,198,167,0.3)]' 
                    : 'bg-white/10 border-white/20 hover:bg-white/20'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Mic className={`w-5 h-5 ${isListening ? 'text-[#00C6A7]' : 'text-white/80'}`} />
              </motion.button>
              
              <div className="px-4 py-2 rounded-xl backdrop-blur-md border bg-[#34D399]/10 border-[#34D399]/20 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#34D399]" />
                <span className="text-sm font-medium text-white/80">
                  Linked via RunAnywhere SDK 🌐
                </span>
              </div>
              
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:bg-white/20 transition-all"
                >
                  Back to Dashboard
                </motion.button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <motion.div 
              className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border ${
                currentTheme === 'dark' 
                  ? 'bg-white/5 border-white/10' 
                  : 'bg-white/80 border-white/20'
              } p-8 shadow-2xl`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex flex-col items-center">
                {/* Avatar with Glow Effect */}
                <div className="relative mb-6">
                  <motion.div 
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] opacity-70 blur-2xl"
                    animate={{
                      scale: [1, 1.05, 1],
                      opacity: [0.5, 0.7, 0.5],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] p-1">
                    <div className="w-full h-full rounded-full bg-gray-800 overflow-hidden">
                      <div className="w-full h-full flex items-center justify-center bg-gray-700 text-4xl font-bold text-white">
                        {profileData.name.charAt(0)}
                      </div>
                    </div>
                  </div>
                  <motion.div 
                    className="absolute -inset-1 rounded-full border-2 border-[#00C6A7] opacity-0"
                    animate={{
                      opacity: [0, 0.5, 0],
                      scale: [1, 1.1, 1.2],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                </div>

                {/* User Info */}
                <h2 className="text-2xl font-bold text-white text-center mb-1">
                  Hello, {profileData.name} 👋
                </h2>
                <p className="text-white/60 text-center mb-4">{profileData.email}</p>
                
                <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#00C6A7]/20 to-[#1E90FF]/20 border border-[#00C6A7]/30 text-[#00C6A7] text-sm font-medium mb-6">
                  {profileData.membership} Member
                </div>

                <div className="w-full space-y-4">
                  <motion.button
                    onClick={() => setIsEditing(!isEditing)}
                    className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white font-medium flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isEditing ? (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    ) : (
                      <>
                        <Edit className="w-4 h-4" />
                        Edit Profile
                      </>
                    )}
                  </motion.button>

                  <button className="w-full py-3 px-6 rounded-xl bg-white/5 border border-white/10 text-white/80 font-medium flex items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                    <Volume2 className="w-4 h-4" />
                    Play AURA Greeting
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Quick Settings */}
            <motion.div 
              className={`mt-6 rounded-3xl backdrop-blur-xl border ${
                currentTheme === 'dark' 
                  ? 'bg-white/5 border-white/10' 
                  : 'bg-white/80 border-white/20'
              } p-6`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="text-lg font-semibold text-white mb-4">Quick Settings</h3>
              <div className="space-y-3">
                <Link href="/settings">
                  <motion.div 
                    className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-3 cursor-pointer"
                    whileHover={{ x: 4 }}
                  >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600">
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Theme Customization</p>
                      <p className="text-xs text-white/60">Dark, light, and beyond</p>
                    </div>
                    <ChevronDown className="ml-auto w-5 h-5 text-white/40" />
                  </motion.div>
                </Link>

                <Link href="/settings/voice">
                  <motion.div 
                    className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-3 cursor-pointer"
                    whileHover={{ x: 4 }}
                  >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600">
                      <Volume2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Voice Preferences</p>
                      <p className="text-xs text-white/60">Tones, styles, and more</p>
                    </div>
                    <ChevronDown className="ml-auto w-5 h-5 text-white/40" />
                  </motion.div>
                </Link>

                <Link href="/settings/notifications">
                  <motion.div 
                    className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center gap-3 cursor-pointer"
                    whileHover={{ x: 4 }}
                  >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600">
                      <Bell className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Notifications</p>
                      <p className="text-xs text-white/60">Alerts and reminders</p>
                    </div>
                    <ChevronDown className="ml-auto w-5 h-5 text-white/40" />
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Personal Info & Devices */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <motion.div 
              className={`rounded-3xl backdrop-blur-xl border ${
                currentTheme === 'dark' 
                  ? 'bg-white/5 border-white/10' 
                  : 'bg-white/80 border-white/20'
              } p-8`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF]">
                  <User className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-white">Personal Information</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#00C6A7]/50"
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <div className="p-3 rounded-xl bg-white/5 text-white">
                      {profileData.name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Email Address</label>
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#00C6A7]/50"
                      placeholder="Enter your email"
                    />
                  ) : (
                    <div className="p-3 rounded-xl bg-white/5 text-white">
                      {profileData.email}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Password</label>
                  <div className="relative">
                    {isEditing ? (
                      <>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          className="w-full p-3 pr-10 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#00C6A7]/50"
                          placeholder="Enter your password"
                        />
                        <button 
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </>
                    ) : (
                      <div className="p-3 rounded-xl bg-white/5 text-white flex justify-between items-center">
                        ••••••••
                        <button 
                          onClick={() => setIsEditing(true)}
                          className="text-sm text-[#00C6A7] hover:underline"
                        >
                          Change
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Role / Occupation</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#00C6A7]/50"
                      placeholder="E.g., Software Engineer, Designer, etc."
                    />
                  ) : (
                    <div className="p-3 rounded-xl bg-white/5 text-white">
                      {profileData.role}
                    </div>
                  )}
                </div>

                {isEditing && (
                  <div className="flex justify-end gap-3 pt-2">
                    <motion.button
                      onClick={() => {
                        setIsEditing(false);
                        // Reset form data
                        setFormData({
                          name: profileData.name,
                          email: profileData.email,
                          password: '••••••••',
                          role: profileData.role,
                        });
                      }}
                      className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 transition-colors"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      onClick={handleSave}
                      className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white font-medium"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Save Changes
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Connected Devices */}
            <motion.div 
              className={`rounded-3xl backdrop-blur-xl border ${
                currentTheme === 'dark' 
                  ? 'bg-white/5 border-white/10' 
                  : 'bg-white/80 border-white/20'
              } p-8`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-[#00C6A7] to-[#1E90FF]">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Connected Devices</h2>
                </div>
                <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2 text-sm">
                  <Plus className="w-4 h-4" />
                  Add Device
                </button>
              </div>

              <div className="space-y-4">
                {devices.map((device) => (
                  <motion.div 
                    key={device.id}
                    className={`p-4 rounded-xl border ${
                      device.isActive 
                        ? 'bg-gradient-to-r from-[#00C6A7]/5 to-[#1E90FF]/5 border-[#00C6A7]/20' 
                        : 'bg-white/5 border-white/5'
                    }`}
                    whileHover={{ y: -2 }}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${
                        device.isActive 
                          ? 'bg-gradient-to-br from-[#00C6A7]/20 to-[#1E90FF]/20 text-[#00C6A7]' 
                          : 'bg-white/5 text-white/60'
                      }`}>
                        {getDeviceIcon(device.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-white">{device.name}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            device.isActive 
                              ? 'bg-[#34D399]/10 text-[#34D399]' 
                              : 'bg-white/10 text-white/60'
                          }`}>
                            {device.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-sm text-white/60">Last active: {device.lastActive}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <motion.button
                          onClick={() => toggleDeviceConnection(device.id)}
                          className={`p-2 rounded-lg ${
                            device.isActive 
                              ? 'bg-white/5 hover:bg-white/10 text-white/80' 
                              : 'bg-[#00C6A7]/10 hover:bg-[#00C6A7]/20 text-[#00C6A7]'
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {device.isActive ? <Wifi className="w-5 h-5" /> : <LinkIcon className="w-5 h-5" />}
                        </motion.button>
                        <button className="p-2 rounded-lg text-white/40 hover:bg-white/5 hover:text-white/60">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    
                    {device.isActive && (
                      <motion.div 
                        className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2 text-sm text-[#00C6A7]"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                      >
                        <div className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
                        <span>Connected via RunAnywhere SDK</span>
                        <div className="ml-auto h-1.5 w-1.5 bg-[#34D399] rounded-full animate-ping" />
                      </motion.div>
                    )}
                  </motion.div>
                ))}

                <motion.button 
                  className="w-full p-4 rounded-xl border-2 border-dashed border-white/10 hover:border-[#00C6A7]/30 hover:bg-[#00C6A7]/5 transition-colors flex flex-col items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-[#00C6A7]/10 flex items-center justify-center text-white/60 group-hover:text-[#00C6A7] transition-colors">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-medium text-white/80 group-hover:text-white">Link New Device</span>
                  <span className="text-xs text-white/50">Connect via RunAnywhere SDK</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Voice Command Feedback */}
      <AnimatePresence>
        {isListening && (
          <motion.div 
            className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3 z-50"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <motion.div 
              className="w-3 h-3 bg-white rounded-full"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span>Listening for commands...</span>
            <button 
              onClick={() => setIsListening(false)}
              className="ml-2 p-1 rounded-full hover:bg-white/20"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
