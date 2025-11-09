'use client';

import { motion } from 'framer-motion';
import { HelpCircle, Mail, MessageSquare, Book, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const faqs = [
  {
    question: 'What is AURA?',
    answer: 'AURA is your personal AI life companion that helps you plan, organize, and manage your daily tasks. It combines voice intelligence, AI automation, and cross-device connectivity to provide a seamless experience.',
  },
  {
    question: 'How does voice activation work?',
    answer: 'Simply say "Hey AURA" to activate voice mode. On the web, we use the Web Speech API for demonstration. On mobile, the RunAnywhere SDK provides real wake word detection.',
  },
  {
    question: 'What is RunAnywhere SDK?',
    answer: 'RunAnywhere SDK enables cross-device synchronization, allowing you to start a conversation on the web and continue it seamlessly on your mobile device with push notifications and voice commands.',
  },
  {
    question: 'Which apps can AURA integrate with?',
    answer: 'AURA can connect with Gmail, Google Calendar, Notion, Slack, WhatsApp, Google Drive, Zoom, and Trello. More integrations are coming soon!',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes! All integrations use OAuth 2.0 for secure authentication. Your credentials are never stored, and all data is encrypted in transit and at rest.',
  },
  {
    question: 'Can I use AURA offline?',
    answer: 'Some features like viewing cached tasks and calendar events work offline. However, AI processing, voice recognition, and sync features require an internet connection.',
  },
];

export default function AboutPage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Thank you for your message! We\'ll get back to you soon.');
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-blue-50">
      {/* Navigation */}
      <nav className="glass border-b border-white/20 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500" />
              <span className="text-2xl font-bold gradient-text">AURA</span>
            </Link>
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="glass px-6 py-2 rounded-xl text-gray-700 hover:bg-white/50 transition-colors"
              >
                Back to Dashboard
              </motion.button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* About Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold gradient-text mb-4">About AURA</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            AURA – The AI Life Hub is a personal agentic AI assistant that helps users plan, organize, and manage their life. 
            It combines voice intelligence, AI automation, and cross-device connectivity into a seamless experience.
          </p>
        </motion.div>

        {/* Mission */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass p-8 rounded-3xl mb-12"
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Our Mission</h2>
          <p className="text-lg text-gray-600 leading-relaxed mb-4">
            We believe that technology should adapt to you, not the other way around. AURA is designed to be your 
            intelligent companion that understands your needs, learns your patterns, and helps you achieve more 
            with less effort.
          </p>
          <p className="text-lg text-gray-600 leading-relaxed">
            Whether you're managing tasks, scheduling meetings, or staying organized, AURA is there to help – 
            accessible anytime, anywhere, through both web and mobile.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid md:grid-cols-2 gap-6 mb-12"
        >
          {[
            {
              icon: '🧠',
              title: 'AI-Powered Intelligence',
              description: 'Advanced AI that learns from your behavior and provides personalized recommendations.',
            },
            {
              icon: '🎙️',
              title: 'Voice First',
              description: 'Natural voice interactions with "Hey AURA" wake word detection on mobile.',
            },
            {
              icon: '🔄',
              title: 'Cross-Device Sync',
              description: 'Seamlessly continue your work across web and mobile with RunAnywhere SDK.',
            },
            {
              icon: '🔗',
              title: 'Smart Integrations',
              description: 'Connect with your favorite apps and let AURA automate your workflow.',
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="glass p-6 rounded-3xl"
            >
              <div className="text-4xl mb-3">{feature.icon}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.05 }}
                className="glass rounded-3xl overflow-hidden"
              >
                <motion.button
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  className="w-full p-6 text-left flex items-center justify-between transition-colors"
                >
                  <span className="font-semibold text-gray-800 text-lg">{faq.question}</span>
                  <motion.span
                    animate={{ rotate: openFAQ === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-2xl text-violet-600"
                  >
                    ↓
                  </motion.span>
                </motion.button>
                <motion.div
                  initial={false}
                  animate={{
                    height: openFAQ === index ? 'auto' : 0,
                    opacity: openFAQ === index ? 1 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass p-8 rounded-3xl mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Get in Touch</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                required
                className="w-full glass-dark p-3 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                required
                className="w-full glass-dark p-3 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                placeholder="your.email@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                required
                rows={5}
                className="w-full glass-dark p-3 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-none"
                placeholder="How can we help you?"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Mail className="w-5 h-5" />
              Send Message
            </motion.button>
          </form>
        </motion.div>

        {/* Credits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="glass p-8 rounded-3xl text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Book className="w-8 h-8 text-violet-600" />
            <h2 className="text-2xl font-bold text-gray-800">Built With Love</h2>
          </div>
          <p className="text-gray-600 mb-4">
            AURA – The AI Life Hub was created for the Web Application Track Hackathon 2025
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-sm text-gray-600">
            <span className="glass-dark px-4 py-2 rounded-full">React</span>
            <span className="glass-dark px-4 py-2 rounded-full">Next.js</span>
            <span className="glass-dark px-4 py-2 rounded-full">TailwindCSS</span>
            <span className="glass-dark px-4 py-2 rounded-full">Framer Motion</span>
            <span className="glass-dark px-4 py-2 rounded-full">RunAnywhere SDK</span>
            <span className="glass-dark px-4 py-2 rounded-full">React Native</span>
          </div>
          <p className="text-sm text-gray-500 mt-6">
            © 2025 AURA. All rights reserved.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
