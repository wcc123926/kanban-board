import React, { useState } from 'react';
import { FaMagnifyingGlass, FaFilter } from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';

export default function SearchFilter({
  searchTerm,
  setSearchTerm,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  hasActiveFilters,
  clearAllFilters,
  filteredTaskCount = null,
  totalTaskCount = null,
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const priorityOptions = [
    { value: 'all', label: '全部优先级' },
    { value: 'low', label: '低优先级' },
    { value: 'medium', label: '中优先级' },
    { value: 'high', label: '高优先级' },
  ];

  const statusOptions = [
    { value: 'all', label: '全部状态' },
    { value: 'pending', label: '待办' },
    { value: 'done', label: '已完成' },
    { value: 'overdue', label: '已过期' },
  ];

  const getPriorityLabel = (value) => {
    const option = priorityOptions.find(o => o.value === value);
    return option ? option.label : value;
  };

  const getStatusLabel = (value) => {
    const option = statusOptions.find(o => o.value === value);
    return option ? option.label : value;
  };

  const getPriorityColor = (value) => {
    if (value === 'all') return 'bg-gray-500';
    if (value === 'low') return 'bg-green-500';
    if (value === 'medium') return 'bg-yellow-500';
    if (value === 'high') return 'bg-red-500';
    return 'bg-gray-500';
  };

  const getStatusColor = (value) => {
    if (value === 'all') return 'bg-gray-500';
    if (value === 'pending') return 'bg-blue-500';
    if (value === 'done') return 'bg-green-500';
    if (value === 'overdue') return 'bg-red-500';
    return 'bg-gray-500';
  };

  const getActiveFiltersSummary = () => {
    const filters = [];
    if (searchTerm) filters.push(`搜索: "${searchTerm}"`);
    if (priorityFilter !== 'all') filters.push(`优先级: ${getPriorityLabel(priorityFilter)}`);
    if (statusFilter !== 'all') filters.push(`状态: ${getStatusLabel(statusFilter)}`);
    return filters;
  };

  const activeFiltersSummary = getActiveFiltersSummary();

  return (
    <div className='flex flex-col items-center gap-3 mt-4 w-full px-2'>
      <div className='flex flex-wrap items-center justify-center gap-3 w-full max-w-md'>
        <div className='relative flex items-center'>
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className='bg-black hover:bg-zinc-800 p-3 z-10 rounded-full shadow-md transition-colors group cursor-pointer'
          >
            <FaMagnifyingGlass className='text-white group-hover:scale-105 transition-transform text-sm' />
          </button>
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                className='absolute left-0 top-0 z-0'
                initial={{ x: -20, width: 0, opacity: 0 }}
                animate={{ x: 0, width: 'auto', opacity: 1 }}
                exit={{ x: -20, width: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                <input
                  type="text"
                  placeholder='搜索任务...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='w-56 sm:w-64 pl-12 py-2.5 bg-white rounded-full shadow-sm focus:outline-none focus:shadow-md transition-shadow text-sm'
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className='absolute right-3 text-gray-500 top-1/2 -translate-y-1/2 hover:text-gray-700 transition-colors'
                  >
                    ✕
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className='relative flex items-center'>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`p-3 z-10 rounded-full shadow-md transition-colors group cursor-pointer relative ${
              hasActiveFilters
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-black hover:bg-zinc-800'
            }`}
          >
            <FaFilter className='text-white group-hover:scale-105 transition-transform text-sm' />
            {hasActiveFilters && (
              <span className='absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-bold'>
                {activeFiltersSummary.length}
              </span>
            )}
          </button>
        </div>

        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className='px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm rounded-full transition-colors flex items-center gap-1'
          >
            <span>清除筛选</span>
            <span>✕</span>
          </button>
        )}
      </div>

      {hasActiveFilters && (
        <div className='flex flex-wrap justify-center items-center gap-2 px-2 w-full max-w-md'>
          {filteredTaskCount !== null && totalTaskCount !== null && (
            <div className='flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/50 rounded-full'>
              <span className='text-blue-700 dark:text-blue-300 text-sm font-medium'>
                找到 {filteredTaskCount} 个任务
              </span>
              <span className='text-blue-500 dark:text-blue-400 text-xs'>
                （共 {totalTaskCount} 个）
              </span>
            </div>
          )}
          {activeFiltersSummary.map((filter, index) => (
            <span
              key={index}
              className='inline-flex items-center px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-full text-xs text-gray-700 dark:text-gray-300'
            >
              {filter}
            </span>
          ))}
        </div>
      )}

      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.3 }}
            className='overflow-hidden w-full max-w-md'
          >
            <div className='bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-gray-200 dark:border-gray-700 mx-2'>
              <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                <FaFilter className='text-blue-500' />
                筛选条件
              </h4>

              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2'>
                    优先级
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {priorityOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setPriorityFilter(option.value)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          priorityFilter === option.value
                            ? `${getPriorityColor(option.value)} text-white shadow-md scale-105`
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2'>
                    状态
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {statusOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setStatusFilter(option.value)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          statusFilter === option.value
                            ? `${getStatusColor(option.value)} text-white shadow-md scale-105`
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {hasActiveFilters && (
                <div className='mt-4 pt-3 border-t border-gray-200 dark:border-gray-700'>
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex flex-wrap gap-2 items-center'>
                      <span className='text-xs text-gray-500'>当前筛选:</span>
                      {priorityFilter !== 'all' && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${getPriorityColor(priorityFilter)} text-white`}>
                          {getPriorityLabel(priorityFilter)}
                        </span>
                      )}
                      {statusFilter !== 'all' && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${getStatusColor(statusFilter)} text-white`}>
                          {getStatusLabel(statusFilter)}
                        </span>
                      )}
                      {searchTerm && (
                        <span className='inline-flex items-center px-2 py-0.5 rounded text-xs bg-purple-500 text-white'>
                          "{searchTerm}"
                        </span>
                      )}
                    </div>
                    <button
                      onClick={clearAllFilters}
                      className='text-xs text-red-500 hover:text-red-600 underline'
                    >
                      重置所有筛选
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
