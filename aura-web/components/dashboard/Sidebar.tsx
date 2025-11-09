'use client';

import { motion } from 'framer-motion';
import { MessageSquare, CheckSquare, BarChart3, Plug, Settings, LogOut, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { icon: MessageSquare, label: 'Chat', href: '/dashboard' },
  { icon: CheckSquare, label: 'Tasks', href: '/dashboard/tasks' },
  { icon: BarChart3, label: 'Insights', href: '/dashboard/insights' },
  { icon: Plug, label: 'Integrations', href: '/dashboard/integrations' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-20 lg:w-64 h-screen sticky top-0 glass-card border-r border-accent-primary/20 flex flex-col p-4"
    >
      {/* AURA Orb Logo */}
      <Link href="/">
        <motion.div
          className="flex items-center gap-3 mb-12 cursor-pointer group"
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow relative"
            animate={{
              boxShadow: [
                '0 0 20px rgba(0, 198, 167, 0.4)',
                '0 0 30px rgba(0, 198, 167, 0.6)',
                '0 0 20px rgba(0, 198, 167, 0.4)',
              ],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="w-6 h-6 text-white" />
            <motion.div
              className="absolute inset-0 rounded-xl bg-accent-primary/30"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
          <span className="hidden lg:block text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            AURA
          </span>
        </motion.div>
      </Link>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                className={`relative flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer group transition-all ${
                  isActive ? 'glass-card' : 'hover:glass-card'
                }`}
                whileHover={{ x: 5 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 rounded-xl border-2 border-accent-primary/50 bg-accent-primary/10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}

                {/* Icon */}
                <motion.div
                  className="relative z-10"
                  animate={
                    isActive
                      ? {
                          rotate: [0, -5, 5, 0],
                        }
                      : {}
                  }
                  transition={{ duration: 0.5 }}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive
                        ? 'text-accent-primary'
                        : 'text-[var(--text-secondary)] group-hover:text-accent-primary'
                    } transition-colors`}
                  />
                </motion.div>

                {/* Label */}
                <span
                  className={`hidden lg:block relative z-10 font-medium ${
                    isActive
                      ? 'bg-gradient-primary bg-clip-text text-transparent'
                      : 'text-[var(--text-secondary)] group-hover:text-accent-primary'
                  } transition-colors`}
                >
                  {item.label}
                </span>

                {/* Hover Glow */}
                <motion.div
                  className="absolute inset-0 rounded-xl bg-accent-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <motion.button
        className="flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--text-secondary)] hover:text-red-400 hover:glass-card transition-all group relative overflow-hidden"
        whileHover={{ x: 5 }}
        whileTap={{ scale: 0.98 }}
      >
        <motion.div
          className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
          initial={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1, opacity: 1 }}
        />
        <LogOut className="w-5 h-5 relative z-10" />
        <span className="hidden lg:block relative z-10 font-medium">Logout</span>
      </motion.button>
    </motion.aside>
  );
}
