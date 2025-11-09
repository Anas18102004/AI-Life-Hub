'use client';

import { motion } from 'framer-motion';
import { Clock, CheckCircle, Smartphone, Zap, TrendingUp } from 'lucide-react';
import { useState } from 'react';

const activities = [
  {
    icon: CheckCircle,
    title: 'Task Completed',
    description: 'Finished "Review project proposal"',
    time: '2 min ago',
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: Smartphone,
    title: 'SDK Sync',
    description: 'Synced via RunAnywhere SDK',
    time: '15 min ago',
    color: 'from-cyan-500 to-blue-500',
    badge: 'RunAnywhere SDK',
  },
  {
    icon: Zap,
    title: 'Automation Triggered',
    description: 'Morning routine started',
    time: '1 hour ago',
    color: 'from-yellow-500 to-orange-500',
  },
  {
    icon: TrendingUp,
    title: 'Productivity Milestone',
    description: 'Reached 90% daily goal',
    time: '2 hours ago',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: CheckCircle,
    title: 'Task Completed',
    description: 'Sent follow-up emails',
    time: '3 hours ago',
    color: 'from-green-500 to-emerald-500',
  },
];

export default function ActivityFeed() {
  const [showAll, setShowAll] = useState(false);
  const displayedActivities = showAll ? activities : activities.slice(0, 3);

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="glass-card p-6 rounded-2xl border border-accent-primary/20 h-full flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-[var(--text-primary)]">Activity Feed</h3>
        <motion.div
          className="w-2 h-2 rounded-full bg-accent-primary"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [1, 0.5, 1],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>

      {/* Mini Chart */}
      <div className="mb-6 p-4 glass-card rounded-xl border border-accent-primary/10">
        <div className="flex items-end justify-between h-20 gap-2">
          {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
            <motion.div
              key={i}
              className="flex-1 bg-gradient-primary rounded-t-lg"
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ opacity: 0.8 }}
            />
          ))}
        </div>
        <p className="text-xs text-[var(--text-secondary)] mt-2">Daily Engagement (Last 7 days)</p>
      </div>

      {/* Activity List */}
      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-hide">
        {displayedActivities.map((activity, index) => {
          const Icon = activity.icon;
          
          return (
            <motion.div
              key={index}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ x: 5, scale: 1.02 }}
              className="glass-card p-4 rounded-xl border border-accent-primary/10 cursor-pointer group relative overflow-hidden"
            >
              {/* New Activity Pulse */}
              {index === 0 && (
                <motion.div
                  className="absolute inset-0 bg-accent-primary/10"
                  animate={{
                    opacity: [0.5, 0, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
              )}

              <div className="flex gap-3 relative z-10">
                {/* Icon */}
                <motion.div
                  className={`w-10 h-10 rounded-lg bg-gradient-to-br ${activity.color} flex items-center justify-center flex-shrink-0 shadow-glow`}
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Icon className="w-5 h-5 text-white" />
                </motion.div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-sm text-[var(--text-primary)] truncate">
                      {activity.title}
                    </h4>
                    <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 truncate">
                    {activity.description}
                  </p>
                  
                  {/* SDK Badge */}
                  {activity.badge && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-accent-primary/20 text-accent-primary rounded-full border border-accent-primary/30"
                    >
                      {activity.badge}
                    </motion.span>
                  )}
                </div>
              </div>

              {/* Hover Glow */}
              <motion.div
                className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity"
              />
            </motion.div>
          );
        })}
      </div>

      {/* Show More Button */}
      <motion.button
        onClick={() => setShowAll(!showAll)}
        className="mt-4 w-full py-3 glass-card rounded-xl text-sm font-medium text-accent-primary hover:bg-accent-primary/10 transition-all border border-accent-primary/20"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {showAll ? 'Show Less' : 'Show More'}
      </motion.button>
    </motion.div>
  );
}
