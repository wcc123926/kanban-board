import React, { useState } from 'react'
import GuideModal from '@/components/GuideModal';
import SettingsModal from '@/components/SettingsModal';
import { FaGithub } from 'react-icons/fa';
import DarkModeToggle from '@/components/DarkModeToggle';
import { motion } from 'framer-motion';
import logo from '../../assets/logo.png';
import SearchFilter from '@/components/SearchFilter'

export default function Header({
  resetBoard,
  searchTerm,
  setSearchTerm,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  hasActiveFilters,
  clearAllFilters,
  filteredTaskCount,
  totalTaskCount,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <header className='w-full py-6 sm:py-10 text-center relative overflow-hidden bg-gradient-to-b from-zinc-50/70 to-zinc-100/30 dark:from-zinc-900/80 dark:to-zinc-700/50 backdrop-blur-md shadow-sm px-4'>
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className='flex flex-col sm:flex-row justify-center items-center gap-4'
      >
        <img src={logo} alt="" className='w-16 h-16 sm:w-20 sm:h-20 md:w-30 drop-shadow-md hover:scale-105 transition-transform duration-300' />
        <motion.h1
          className='font-smooch text-3xl sm:text-4xl md:text-5xl text-zinc-800 font-extrabold dark:text-white py-2 sm:py-4 sm:py-8 tracking-wide transition-colors duration-500 drop-shadow-lg'
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          Kanban Board
        </motion.h1>
      </motion.div>

      <motion.p
        className='text-center text-gray-600 dark:text-gray-300 mt-1 sm:mt-2 md:mt-4 text-base sm:text-lg md:text-xl px-2'
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        轻松管理你的任务
      </motion.p>

      <SearchFilter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        hasActiveFilters={hasActiveFilters}
        clearAllFilters={clearAllFilters}
        filteredTaskCount={filteredTaskCount}
        totalTaskCount={totalTaskCount}
      />

      <motion.div
        className='flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-6 sm:mt-8 md:mt-12'
      >
        <motion.a
          href="https://github.com/JohannesL2/kanban-board"
          target='_blank'
          rel='noopener noreferrer'
          className='text-gray-500 dark:text-white'
          whileHover={{ scale: 1.2, color: "#4f46e5" }}
          whileTap={{ scale: 0.95 }}
          initial={{ y: 0 }}
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "loop" }}
        >
          <FaGithub size={28} />
        </motion.a>

        <motion.button
          className='px-3 py-1.5 sm:px-4 sm:py-2 bg-black/20 text-white dark:bg-zinc-200 dark:hover:bg-zinc-300 dark:text-black rounded-xl hover:bg-black/30 transition cursor-pointer text-sm sm:text-base'
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
        >
          使用说明
        </motion.button>
        <motion.button
          className='px-3 py-1.5 sm:px-4 sm:py-2 bg-black/20 text-white dark:bg-zinc-200 dark:hover:bg-zinc-300 dark:text-black rounded-xl hover:bg-black/30 transition cursor-pointer text-sm sm:text-base'
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsSettingsOpen(true)}
        >
          设置
        </motion.button>

        <DarkModeToggle />

        <GuideModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} resetBoard={resetBoard} />
      </motion.div>
    </header>
  )
}
