'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useTheme } from '@/components/ThemeProvider'
import { Mic, Search, Plus, Calendar as CalendarIcon, CheckCircle, Clock, Bell, Smartphone, ChevronLeft, ChevronRight } from 'lucide-react'
import AuraOrb from '@/components/AuraOrb'
import { useTasks } from '@/hooks/useTasks'
import { useAuth } from '@/hooks/useAuth'

// Mock data for tasks
const mockTasks = [
  { id: 1, title: 'Team Meeting', category: 'Work', time: '10:00 AM', date: '2024-10-15', urgent: false, completed: false },
  { id: 2, title: 'Gym Session', category: 'Personal', time: '6:00 PM', date: '2024-10-15', urgent: false, completed: false },
  { id: 3, title: 'Client Call', category: 'Work', time: '2:00 PM', date: '2024-10-16', urgent: true, completed: false },
  // Add more mock tasks as needed
]

const TasksPage = () => {
  const { theme } = useTheme()
  const { user } = useAuth()
  
  // Use real tasks hook
  const { 
    tasks: tasksData, 
    isLoading, 
    createTask, 
    updateTask, 
    deleteTask, 
    toggleTaskComplete: toggleComplete 
  } = useTasks(user?.id)
  
  // Local UI state
  const [isListening, setIsListening] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentTab, setCurrentTab] = useState('Today')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', category: 'Work', date: '', time: '', notes: '' })
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth())
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  
  // Combine all tasks for display
  const allTasks = [...tasksData.today, ...tasksData.upcoming, ...tasksData.completed]

  const toggleVoice = () => {
    setIsListening(!isListening)
    // Mock voice processing
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false)
        // Simulate adding a task or other action
      }, 3000)
    }
  }

  const toggleThemeMode = () => {
    // Theme toggle handled by ThemeProvider
    console.log('Theme toggle clicked')
  }

  const handleAddTask = async () => {
    if (newTask.title) {
      await createTask({
        title: newTask.title,
        category: newTask.category,
        date: newTask.date,
        time: newTask.time,
        description: newTask.notes,
        status: 'pending'
      })
      setShowAddModal(false)
      setNewTask({ title: '', category: 'Work', date: '', time: '', notes: '' })
    }
  }

  const toggleTaskComplete = async (id: string) => {
    await toggleComplete(id)
  }

  const sendToMobile = (id?: number) => {
    // Mock SDK sync animation
    console.log(`Task ${id ? id : 'all'} synced to mobile`)
  }

  // Calendar logic
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay()
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const prevMonthDays = Array.from({ length: firstDayOfMonth }, () => null)

  const changeMonth = (delta: number) => {
    let newMonth = currentMonth + delta
    let newYear = currentYear
    if (newMonth < 0) {
      newMonth = 11
      newYear--
    } else if (newMonth > 11) {
      newMonth = 0
      newYear++
    }
    setCurrentMonth(newMonth)
    setCurrentYear(newYear)
  }

  const getTaskCountForDay = (day: number) => {
    return allTasks.filter(t => {
      if (!t.date) return false
      const taskDate = new Date(t.date)
      return taskDate.getDate() === day && taskDate.getMonth() === currentMonth
    }).length
  }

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
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-white/10 border border-white/20">🗓️ Tasks</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          className={`w-full h-full opacity-5 ${theme === 'dark' ? 'bg-gradient-to-tr from-[#00C6A7] to-[#46C9E3]' : 'bg-gradient-to-tr from-[#00C6A7]/50 to-[#46C9E3]/50'}`}
          animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
        />
        {/* Soft particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${theme === 'dark' ? 'bg-teal-400/10' : 'bg-teal-300/10'}`}
            style={{
              width: Math.random() * 10 + 5,
              height: Math.random() * 10 + 5,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0, 0.5, 0],
            }}
            transition={{
              duration: Math.random() * 5 + 5,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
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
              🗓️ Tasks & Reminders
            </motion.h1>
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className={`flex items-center px-4 py-2 rounded-full backdrop-blur-md border ${theme === 'dark' ? 'border-white/20 bg-white/5' : 'border-black/20 bg-black/5'} focus-within:border-[#00C6A7]/50 focus-within:shadow-[0_0_15px_rgba(0,198,167,0.25)] transition-all`}>
                <Search className={`h-5 w-5 ${theme === 'dark' ? 'text-white/60' : 'text-gray-500'}`} />
                <input 
                  type="text" 
                  placeholder="Search tasks..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`bg-transparent outline-none pl-2 text-sm ${theme === 'dark' ? 'text-white placeholder-white/50' : 'text-gray-800 placeholder-gray-500'}`}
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
              {/* SDK Sync Badge */}
              <div className={`px-3 py-2 rounded-full backdrop-blur-md bg-[#34D399]/10 border border-[#34D399]/20 flex items-center space-x-2`}>
                <Smartphone className="h-4 w-4 text-[#34D399]" />
                <span className={`text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Connected via RunAnywhere 🌐</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex max-w-7xl mx-auto w-full p-6 space-x-6">
          {/* Left Panel - Calendar View */}
          <motion.div 
            className={`w-1/3 backdrop-blur-2xl p-6 rounded-2xl ${theme === 'dark' ? 'bg-white/5 border border-white/10' : 'bg-black/5 border border-black/10'} shadow-[0_0_30px_rgba(0,198,167,0.1)]`}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-4">
              <motion.button onClick={() => changeMonth(-1)} whileHover={{ scale: 1.1 }}><ChevronLeft /></motion.button>
              <h2 className="text-lg font-semibold">{new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
              <motion.button onClick={() => changeMonth(1)} whileHover={{ scale: 1.1 }}><ChevronRight /></motion.button>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => <div key={day} className={`${theme === 'dark' ? 'text-white/80' : 'text-gray-600'}`}>{day}</div>)}
              {prevMonthDays.map((_, i) => <div key={`prev-${i}`} className="text-transparent">.</div>)}
              {calendarDays.map(day => {
                const taskCount = getTaskCountForDay(day)
                const isToday = day === new Date().getDate() && currentMonth === new Date().getMonth()
                return (
                  <motion.div
                    key={day}
                    className={`p-2 rounded-full cursor-pointer relative ${isToday ? 'bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] text-white' : `${theme === 'dark' ? 'text-white/80 hover:bg-white/10' : 'text-gray-700 hover:bg-black/5'}`}`}
                    whileHover={{ scale: 1.1, boxShadow: '0 0 15px rgba(0,198,167,0.25)' }}
                  >
                    {day}
                    {taskCount > 0 && <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* Right Panel - Task List View */}
          <motion.div 
            className={`flex-1 backdrop-blur-2xl p-6 rounded-2xl ${theme === 'dark' ? 'bg-white/5 border border-white/10' : 'bg-black/5 border border-black/10'} shadow-[0_0_30px_rgba(0,198,167,0.1)] overflow-y-auto`}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex space-x-4 mb-6">
              {['Today', 'Upcoming', 'Completed'].map(tab => (
                <motion.button
                  key={tab}
                  onClick={() => setCurrentTab(tab)}
                  className={`px-4 py-2 rounded-full ${currentTab === tab ? 'bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white shadow-[0_4px_20px_rgba(0,198,167,0.25)]' : `${theme === 'dark' ? 'bg-white/5 border border-white/20 text-white/80' : 'bg-black/5 border border-black/20 text-gray-700'}`}`}
                  whileHover={{ scale: 1.05 }}
                >
                  {tab}
                </motion.button>
              ))}
            </div>
            <div className="space-y-4">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00C6A7] mx-auto"></div>
                  <p className="mt-4 text-sm text-gray-500">Loading tasks...</p>
                </div>
              ) : (
                <>
                  {(() => {
                    let displayTasks = []
                    if (currentTab === 'Today') displayTasks = tasksData.today
                    else if (currentTab === 'Upcoming') displayTasks = tasksData.upcoming
                    else displayTasks = tasksData.completed
                    
                    if (displayTasks.length === 0) {
                      return (
                        <div className="text-center py-8 text-gray-500">
                          No {currentTab.toLowerCase()} tasks
                        </div>
                      )
                    }
                    
                    return displayTasks.map(task => (
                      <motion.div
                        key={task.id}
                        className={`p-4 rounded-2xl backdrop-blur-md border ${task.category === 'Work' ? 'border-[#38BDF8]/30 bg-[#38BDF8]/5' : task.category === 'Personal' ? 'border-[#34D399]/30 bg-[#34D399]/5' : 'border-[#F59E0B]/30 bg-[#F59E0B]/5'} hover:shadow-[0_0_20px_rgba(0,198,167,0.25)]`}
                        whileHover={{ scale: 1.03, y: -2 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{task.title}</h3>
                            <div className={`flex items-center space-x-2 text-sm ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`}>
                              <Clock className="h-4 w-4" />
                              <span>{task.time || 'No time set'}</span>
                              {task.description && <Bell className="h-4 w-4" />}
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <motion.button onClick={() => sendToMobile()} whileHover={{ scale: 1.1 }}>
                              <Smartphone className={`h-5 w-5 ${theme === 'dark' ? 'text-white/70' : 'text-gray-600'}`} />
                            </motion.button>
                            <motion.button onClick={() => toggleTaskComplete(task.id)} whileHover={{ scale: 1.1 }}>
                              <CheckCircle className={`h-5 w-5 ${task.status === 'completed' ? 'text-[#34D399]' : `${theme === 'dark' ? 'text-white/40' : 'text-gray-400'}`}`} />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  })()}
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Floating Add Task Button */}
        <motion.button
          onClick={() => setShowAddModal(true)}
          className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-br from-[#00C6A7] to-[#1E90FF] shadow-[0_0_30px_rgba(0,198,167,0.5)] flex items-center justify-center"
          animate={{ scale: [0.98, 1.03, 0.98] }}
          transition={{ duration: 2, repeat: Infinity }}
          whileHover={{ scale: 1.1, boxShadow: '0 0 40px rgba(0,198,167,0.7)' }}
        >
          <Plus className="h-8 w-8 text-white" />
        </motion.button>

        {/* Add Task Modal */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className={`p-8 rounded-2xl backdrop-blur-3xl ${theme === 'dark' ? 'bg-black/30 border border-white/20' : 'bg-white/30 border border-black/20'} w-96`}
              >
                <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Add New Task</h2>
                <input
                  type="text"
                  placeholder="Task Title"
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                  className={`w-full p-3 mb-3 rounded-lg border ${theme === 'dark' ? 'bg-white/10 border-white/20 text-white placeholder-white/50' : 'bg-black/5 border-black/20 text-gray-800 placeholder-gray-500'}`}
                />
                <select
                  value={newTask.category}
                  onChange={e => setNewTask({ ...newTask, category: e.target.value })}
                  className={`w-full p-3 mb-3 rounded-lg border ${theme === 'dark' ? 'bg-white/10 border-white/20 text-white' : 'bg-black/5 border-black/20 text-gray-800'}`}
                >
                  <option>Work</option>
                  <option>Personal</option>
                  <option>Urgent</option>
                </select>
                <input
                  type="date"
                  value={newTask.date}
                  onChange={e => setNewTask({ ...newTask, date: e.target.value })}
                  className={`w-full p-3 mb-3 rounded-lg border ${theme === 'dark' ? 'bg-white/10 border-white/20 text-white' : 'bg-black/5 border-black/20 text-gray-800'}`}
                />
                <input
                  type="time"
                  value={newTask.time}
                  onChange={e => setNewTask({ ...newTask, time: e.target.value })}
                  className={`w-full p-3 mb-3 rounded-lg border ${theme === 'dark' ? 'bg-white/10 border-white/20 text-white' : 'bg-black/5 border-black/20 text-gray-800'}`}
                />
                <textarea
                  placeholder="Notes"
                  value={newTask.notes}
                  onChange={e => setNewTask({ ...newTask, notes: e.target.value })}
                  className={`w-full p-3 mb-4 rounded-lg border ${theme === 'dark' ? 'bg-white/10 border-white/20 text-white placeholder-white/50' : 'bg-black/5 border-black/20 text-gray-800 placeholder-gray-500'}`}
                />
                <div className="flex justify-end space-x-3">
                  <button onClick={() => setShowAddModal(false)} className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-white/10 text-white' : 'bg-black/5 text-gray-800'}`}>Cancel</button>
                  <motion.button 
                    onClick={handleAddTask}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#00C6A7] to-[#1E90FF] text-white"
                    whileHover={{ scale: 1.05 }}
                  >
                    Add Task
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* AURA Orb for Voice Feedback */}
        <div className="fixed bottom-4 right-4">
          <AuraOrb size={60} isListening={isListening} />
        </div>
      </div>
    </div>
  )
}

export default TasksPage