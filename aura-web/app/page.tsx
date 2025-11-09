'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { Brain, Sparkles, Zap, Globe, ArrowRight, Check, Star, MessageSquare, Mic, Cloud, Link as LinkIcon, Smartphone, Mail, Calendar, Droplet, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import AuraOrb from '@/components/AuraOrb';
import ParticleBackground from '@/components/ParticleBackground';
import RunAnywhereBadge from '@/components/RunAnywhereBadge';
import ThemeToggle from '@/components/ThemeToggle';
import RegisterButton from '@/components/ui/RegisterButton';
import Link from 'next/link';

const chatMessages = [
  { text: "Plan my week 📅", delay: 0 },
  { text: "Summarize unread emails 📧", delay: 2 },
  { text: "Remind me to drink water 💧", delay: 4 },
  { text: "Hey AURA, sync with my phone 📱", delay: 6 },
];

const features = [
  {
    icon: Brain,
    title: "Intelligent Automation",
    description: "AURA understands your intent and executes seamlessly.",
  },
  {
    icon: LinkIcon,
    title: "RunAnywhere SDK Integration",
    description: "Your AI follows you across devices — instantly.",
  },
  {
    icon: Mic,
    title: "Always Listening",
    description: "Say 'Hey AURA' anytime to begin.",
  },
  {
    icon: Cloud,
    title: "Connected Everywhere",
    description: "Stay synced on all platforms effortlessly.",
  }
];

const testimonials = [
  {
    name: "Alex Chen",
    role: "Product Manager",
    text: "AURA transformed how I organize my day. It's like having a personal assistant that truly understands me.",
    avatar: "AC"
  },
  {
    name: "Sarah Martinez",
    role: "Entrepreneur",
    text: "The RunAnywhere SDK integration is seamless. My tasks sync perfectly between my laptop and phone.",
    avatar: "SM"
  },
  {
    name: "James Wilson",
    role: "Developer",
    text: "Finally, an AI assistant that feels alive. The voice commands work flawlessly.",
    avatar: "JW"
  }
];

export default function Home() {
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.95]);

  return (
    <div className="min-h-screen overflow-hidden relative">
      <ParticleBackground />
      <ThemeToggle />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 py-20">
        <motion.div 
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="max-w-7xl mx-auto text-center relative z-10"
        >
          {/* Floating Badge */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex justify-center mb-8"
          >
            <RunAnywhereBadge />
          </motion.div>

          {/* Main Orb */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
            className="flex justify-center mb-12"
          >
            <AuraOrb size={320} />
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-6xl md:text-7xl lg:text-8xl font-bold mb-6 font-display"
          >
            <span className="block mb-2 text-[var(--text-secondary)] text-2xl md:text-3xl font-normal">
              Hey AURA 👋
            </span>
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Your AI Life Companion
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-xl md:text-2xl text-[var(--text-secondary)] mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Plan. Automate. Sync. Everywhere.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex flex-col items-center justify-center gap-4 mb-20 w-full max-w-md mx-auto"
          >
            <div className="w-full">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group w-full px-10 py-5 bg-gradient-primary text-white rounded-2xl font-bold text-lg shadow-glow-lg flex items-center justify-center gap-3 relative overflow-hidden mb-4"
              >
                <motion.div
                  className="absolute inset-0 bg-white/20"
                  initial={{ x: '-100%' }}
                  whileHover={{ x: '100%' }}
                  transition={{ duration: 0.5 }}
                />
                <span className="relative z-10">Start Chatting with AURA</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              </motion.button>
              
              <div className="relative flex items-center my-4">
                <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-sm">or</span>
                <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              
              <RegisterButton variant="primary" className="w-full" />
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-10 py-5 glass-card rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 mt-4"
            >
              <Smartphone className="w-5 h-5 text-accent-primary" />
              Download Mobile App
            </motion.button>
          </motion.div>

          {/* Holographic lines connecting to content */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-accent-primary/50 to-transparent" />
        </motion.div>
      </section>

      {/* Live Interaction Strip */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide">
              {chatMessages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ x: -50, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2, duration: 0.6 }}
                  className="glass-card px-6 py-4 rounded-2xl min-w-[280px] flex items-center gap-3 group hover:shadow-glow transition-all cursor-pointer"
                >
                  <motion.div
                    className="w-3 h-3 rounded-full bg-accent-primary"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: index * 0.3,
                    }}
                  />
                  <span className="font-medium text-[var(--text-primary)]">{msg.text}</span>
                </motion.div>
              ))}
            </div>
            
            {/* Waveform indicator */}
            <motion.div className="flex justify-center gap-1 mt-6">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-accent-primary rounded-full"
                  animate={{
                    height: [8, 24, 8],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.05,
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl md:text-6xl font-bold mb-6 font-display">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Powerful Features
              </span>
            </h2>
            <p className="text-xl text-[var(--text-secondary)] max-w-2xl mx-auto">
              Everything you need to manage your life, powered by cutting-edge AI
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                whileHover={{ y: -8, scale: 1.03 }}
                className="relative glass-card p-8 rounded-3xl group cursor-pointer overflow-hidden"
              >
                {/* Glowing border on hover */}
                <motion.div
                  className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0, 198, 167, 0.2), rgba(30, 144, 255, 0.2))',
                  }}
                />
                
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-glow">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-[var(--text-primary)]">{feature.title}</h3>
                  <p className="text-[var(--text-secondary)] leading-relaxed">{feature.description}</p>
                </div>
                
                {/* Floating motion effect */}
                <motion.div
                  className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent-primary/10 rounded-full blur-2xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: index * 0.2,
                  }}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl md:text-6xl font-bold mb-6 font-display">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                How It Works
              </span>
            </h2>
          </motion.div>

          <div className="relative">
            {/* Connecting lines */}
            <svg className="absolute inset-0 w-full h-full hidden md:block" style={{ zIndex: 0 }}>
              <motion.path
                d="M 200 150 Q 400 100, 600 150"
                stroke="url(#flowGradient)"
                strokeWidth="2"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 0.5 }}
                viewport={{ once: true }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
              <motion.path
                d="M 600 150 Q 800 100, 1000 150"
                stroke="url(#flowGradient)"
                strokeWidth="2"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 0.5 }}
                viewport={{ once: true }}
                transition={{ duration: 2, ease: "easeInOut", delay: 0.5 }}
              />
              <defs>
                <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00C6A7" />
                  <stop offset="100%" stopColor="#1E90FF" />
                </linearGradient>
              </defs>
            </svg>

            <div className="grid md:grid-cols-3 gap-12 relative z-10">
              {[
                { icon: Mic, title: "Voice Input", desc: "Voice waves merge into AURA orb", step: 1 },
                { icon: Brain, title: "AI Core", desc: "Geometric flow map of AI logic", step: 2 },
                { icon: Smartphone, title: "Mobile Sync", desc: "Beam transfers to your device", step: 3 }
              ].map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 50, opacity: 0, scale: 0.9 }}
                  whileInView={{ y: 0, opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.3, duration: 0.6 }}
                  className="relative"
                >
                  <div className="glass-card p-10 rounded-3xl text-center relative overflow-hidden group">
                    {/* Step number badge */}
                    <motion.div
                      className="absolute -top-4 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-gradient-primary text-white font-bold text-2xl flex items-center justify-center shadow-glow z-20"
                      whileHover={{ scale: 1.1, rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      {step.step}
                    </motion.div>

                    {/* Icon */}
                    <motion.div
                      className="w-20 h-20 mx-auto mb-6 mt-6 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <step.icon className="w-10 h-10 text-white" />
                    </motion.div>

                    <h3 className="text-2xl font-bold mb-3 text-[var(--text-primary)]">{step.title}</h3>
                    <p className="text-[var(--text-secondary)]">{step.desc}</p>

                    {/* Animated background glow */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-10 transition-opacity rounded-3xl"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 font-display">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Trusted by Thousands
              </span>
            </h2>
            <p className="text-[var(--text-secondary)] text-lg">
              Trusted by 10K+ users who let AURA organize their digital lives.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                whileHover={{ y: -8 }}
                className="glass-card p-8 rounded-3xl relative overflow-hidden group"
              >
                {/* Glowing avatar */}
                <div className="flex items-center gap-4 mb-6">
                  <motion.div
                    className="w-14 h-14 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-glow"
                    whileHover={{ scale: 1.1, rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    {testimonial.avatar}
                  </motion.div>
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)]">{testimonial.name}</h4>
                    <p className="text-sm text-[var(--text-secondary)]">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  "{testimonial.text}"
                </p>

                {/* Hover glow effect */}
                <motion.div
                  className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* RunAnywhere SDK CTA */}
      <section className="relative py-32 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="gradient-border p-16 rounded-3xl text-center relative overflow-hidden"
          >
            {/* Animated diagonal lines */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(10)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute h-px bg-gradient-to-r from-transparent via-accent-primary/30 to-transparent"
                  style={{
                    top: `${i * 10}%`,
                    width: '200%',
                    left: '-50%',
                  }}
                  animate={{
                    x: ['0%', '50%'],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: 'linear',
                  }}
                />
              ))}
            </div>

            <div className="relative z-10">
              {/* Holographic RunAnywhere logo */}
              <motion.div
                className="flex justify-center mb-8"
                animate={{
                  rotateY: [0, 360],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              >
                <div className="relative">
                  <Globe className="w-20 h-20 text-accent-primary" />
                  <motion.div
                    className="absolute inset-0"
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                  >
                    <Globe className="w-20 h-20 text-accent-secondary" />
                  </motion.div>
                </div>
              </motion.div>

              <h2 className="text-4xl md:text-5xl font-bold mb-6 font-display">
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Powered by RunAnywhere SDK
                </span>
              </h2>
              <p className="text-xl text-[var(--text-secondary)] mb-10 max-w-2xl mx-auto">
                Bridging your web and mobile AURA experience seamlessly.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-gradient-primary text-white rounded-2xl font-bold shadow-glow-lg"
                >
                  Test SDK Sync
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 glass-card rounded-2xl font-semibold flex items-center gap-2"
                >
                  <Smartphone className="w-5 h-5 text-accent-primary" />
                  Download Mobile App
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-20 px-6 mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="glass-card p-12 rounded-3xl relative overflow-hidden">
            {/* Scanning motion effect */}
            <motion.div
              className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent-primary to-transparent"
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            />

            <div className="grid md:grid-cols-4 gap-12 relative z-10">
              {/* Logo and tagline */}
              <div className="md:col-span-2">
                <motion.div
                  className="flex items-center gap-3 mb-4"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                    AURA
                  </span>
                </motion.div>
                <p className="text-[var(--text-secondary)] mb-6">
                  The AI Life Hub that understands you.
                </p>
                <div className="flex gap-4">
                  {[Globe, Users, MessageSquare].map((Icon, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.2, rotate: 360 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-10 h-10 rounded-full glass-card flex items-center justify-center group"
                    >
                      <Icon className="w-5 h-5 text-accent-primary group-hover:text-accent-secondary transition-colors" />
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Quick links */}
              <div>
                <h4 className="font-bold text-[var(--text-primary)] mb-4">Quick Links</h4>
                <ul className="space-y-2">
                  {['About', 'Features', 'SDK Docs', 'Help Center'].map((link) => (
                    <li key={link}>
                      <motion.a
                        href="#"
                        className="text-[var(--text-secondary)] hover:text-accent-primary transition-colors"
                        whileHover={{ x: 5 }}
                      >
                        {link}
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="font-bold text-[var(--text-primary)] mb-4">Connect</h4>
                <ul className="space-y-2">
                  {['Twitter', 'Discord', 'GitHub', 'Email'].map((link) => (
                    <li key={link}>
                      <motion.a
                        href="#"
                        className="text-[var(--text-secondary)] hover:text-accent-primary transition-colors"
                        whileHover={{ x: 5 }}
                      >
                        {link}
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="mt-12 pt-8 border-t border-[var(--glass-border)] flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-[var(--text-secondary)]">
                © 2025 AURA. Built for Hackathon 2025.
              </p>
              <div className="flex gap-6 text-sm text-[var(--text-secondary)]">
                <motion.a href="#" whileHover={{ color: 'var(--accent-primary)' }}>Privacy</motion.a>
                <motion.a href="#" whileHover={{ color: 'var(--accent-primary)' }}>Terms</motion.a>
                <motion.a href="#" whileHover={{ color: 'var(--accent-primary)' }}>Cookies</motion.a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
