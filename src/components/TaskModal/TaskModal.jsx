import { Button, Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function TaskModal({ isOpen, onClose, task, onSave, sectionId, sections }) {
  const [formData, setFormData] = useState({
    text: '',
    priority: 'low',
    dueDate: '',
    description: '',
    done: false,
    fontSize: 'base',
    bold: false,
  });
  const [errors, setErrors] = useState({});
  const [selectedSectionId, setSelectedSectionId] = useState(sectionId);

  useEffect(() => {
    if (task) {
      setFormData({
        text: task.text || '',
        priority: task.priority || 'low',
        dueDate: task.dueDate || '',
        description: task.description || '',
        done: task.done || false,
        fontSize: task.fontSize || 'base',
        bold: task.bold || false,
      });
    } else {
      setFormData({
        text: '',
        priority: 'low',
        dueDate: '',
        description: '',
        done: false,
        fontSize: 'base',
        bold: false,
      });
    }
    setSelectedSectionId(sectionId);
    setErrors({});
  }, [task, sectionId, isOpen]);

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const todayDisplay = today.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });

  const validate = () => {
    const newErrors = {};
    
    if (!formData.text.trim()) {
      newErrors.text = '标题不能为空';
    }
    
    if (formData.dueDate) {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      if (!datePattern.test(formData.dueDate)) {
        newErrors.dueDate = '格式应为 YYYY-MM-DD（如 2026-04-30）';
      } else {
        const date = new Date(formData.dueDate);
        if (isNaN(date.getTime())) {
          newErrors.dueDate = `请输入有效日期（今天是 ${todayDisplay}）`;
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    
    const taskData = {
      ...formData,
      updatedAt: Date.now(),
    };
    
    onSave(task, taskData, selectedSectionId);
    onClose();
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const isOverdue = () => {
    if (!formData.dueDate) return false;
    const dueDate = new Date(formData.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  const getPriorityLabel = (priority) => {
    const labels = { low: '低', medium: '中', high: '高' };
    return labels[priority] || priority;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'text-green-600 bg-green-100',
      medium: 'text-yellow-600 bg-yellow-100',
      high: 'text-red-600 bg-red-100',
    };
    return colors[priority] || colors.low;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as='div'
          open={isOpen}
          onClose={onClose}
          className="relative z-50 focus:outline-none"
        >
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            aria-hidden="true"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0}}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ type: 'spring', damping: 20, stiffness: 200 }}
              className='w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl bg-gray-900/95 shadow-2xl backdrop-blur-xl ring-1 ring-white/10 overflow-hidden'
            >
              <DialogPanel className='flex flex-col h-full'>
                <div className='flex-shrink-0 p-6 pb-4'>
                  <DialogTitle
                    as="h3"
                    className="text-xl font-bold text-white"
                  >
                    {task ? '✏️ 编辑任务' : '➕ 新增任务'}
                  </DialogTitle>
                </div>

                <div className='flex-1 overflow-y-auto px-6 pb-4'>
                  <div className='space-y-4'>
                    <div>
                      <label className='block text-sm font-medium text-white/80 mb-1'>
                        标题 <span className='text-red-400'>*</span>
                      </label>
                      <input
                        type='text'
                        value={formData.text}
                        onChange={(e) => handleInputChange('text', e.target.value)}
                        placeholder='输入任务标题...'
                        className={`w-full px-3 py-2 rounded-lg bg-white/10 text-white placeholder-gray-400 border ${
                          errors.text ? 'border-red-500' : 'border-white/20'
                        } focus:outline-none focus:border-blue-500 transition-colors`}
                      />
                      {errors.text && (
                        <p className='text-red-400 text-sm mt-1'>{errors.text}</p>
                      )}
                    </div>

                    <div>
                      <label className='block text-sm font-medium text-white/80 mb-1'>
                        描述
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder='输入任务描述...'
                        rows={3}
                        className='w-full px-3 py-2 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/20 focus:outline-none focus:border-blue-500 transition-colors resize-none'
                      />
                    </div>

                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                      <div>
                        <label className='block text-sm font-medium text-white/80 mb-1'>
                          优先级
                        </label>
                        <select
                          value={formData.priority}
                          onChange={(e) => handleInputChange('priority', e.target.value)}
                          className='w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:border-blue-500 transition-colors'
                        >
                          <option value='low'>低</option>
                          <option value='medium'>中</option>
                          <option value='high'>高</option>
                        </select>
                      </div>

                      <div>
                        <label className='block text-sm font-medium text-white/80 mb-1'>
                          截止时间
                          <span className='ml-2 text-xs text-white/50'>（今天：{todayDisplay}）</span>
                        </label>
                        <input
                          type='date'
                          value={formData.dueDate}
                          onChange={(e) => handleInputChange('dueDate', e.target.value)}
                          min={todayStr}
                          className={`w-full px-3 py-2 rounded-lg bg-white/10 text-white border ${
                            errors.dueDate ? 'border-red-500' : 
                            (formData.dueDate && isOverdue()) ? 'border-red-400' : 'border-white/20'
                          } focus:outline-none focus:border-blue-500 transition-colors`}
                        />
                        {formData.dueDate && !errors.dueDate && (
                          <p className={`text-sm mt-1 ${
                            isOverdue() ? 'text-red-400' : 
                            formData.dueDate === todayStr ? 'text-yellow-400' : 'text-green-400'
                          }`}>
                            {isOverdue() ? '⚠️ 已过期' : 
                             formData.dueDate === todayStr ? '📅 今天截止' :
                             formData.dueDate < todayStr ? '⚠️ 已过期' : '✅ 有效日期'}
                          </p>
                        )}
                        {errors.dueDate && (
                          <p className='text-red-400 text-sm mt-1'>{errors.dueDate}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className='block text-sm font-medium text-white/80 mb-1'>
                        所属看板
                      </label>
                      <select
                        value={selectedSectionId || ''}
                        onChange={(e) => setSelectedSectionId(Number(e.target.value))}
                        className='w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:border-blue-500 transition-colors'
                      >
                        {sections.map((section) => (
                          <option key={section.id} value={section.id}>
                            {section.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className='flex flex-wrap items-center gap-4'>
                      <label className='flex items-center gap-2 cursor-pointer'>
                        <input
                          type='checkbox'
                          checked={formData.done}
                          onChange={(e) => handleInputChange('done', e.target.checked)}
                          className='w-4 h-4 accent-green-500 cursor-pointer'
                        />
                        <span className='text-white/80 text-sm'>已完成</span>
                      </label>

                      <label className='flex items-center gap-2 cursor-pointer'>
                        <input
                          type='checkbox'
                          checked={formData.bold}
                          onChange={(e) => handleInputChange('bold', e.target.checked)}
                          className='w-4 h-4 accent-blue-500 cursor-pointer'
                        />
                        <span className='text-white/80 text-sm'>粗体</span>
                      </label>
                    </div>

                    <div>
                      <label className='block text-sm font-medium text-white/80 mb-1'>
                        字体大小
                      </label>
                      <select
                        value={formData.fontSize}
                        onChange={(e) => handleInputChange('fontSize', e.target.value)}
                        className='w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:border-blue-500 transition-colors'
                      >
                        <option value='xs'>XS</option>
                        <option value='sm'>SM</option>
                        <option value='base'>BASE</option>
                        <option value='lg'>LG</option>
                        <option value='xl'>XL</option>
                        <option value='2xl'>2XL</option>
                      </select>
                    </div>

                    {task && (
                      <div className='pt-4 border-t border-white/10 space-y-2'>
                        <p className='text-white/60 text-sm'>
                          <span className='font-medium'>创建时间:</span>{' '}
                          {new Date(task.id).toLocaleString('zh-CN')}
                        </p>
                        {task.updatedAt && (
                          <p className='text-white/60 text-sm'>
                            <span className='font-medium'>更新时间:</span>{' '}
                            {new Date(task.updatedAt).toLocaleString('zh-CN')}
                          </p>
                        )}
                        {formData.dueDate && (
                          <p className={`text-sm ${isOverdue() ? 'text-red-400' : 'text-white/60'}`}>
                            <span className='font-medium'>截止时间:</span>{' '}
                            {new Date(formData.dueDate).toLocaleDateString('zh-CN')}
                            {isOverdue() && ' (已过期)'}
                          </p>
                        )}
                        <div className='flex items-center gap-2'>
                          <span className='text-white/60 text-sm font-medium'>优先级:</span>
                          <span className={`px-2 py-0.5 rounded text-sm font-medium ${getPriorityColor(formData.priority)}`}>
                            {getPriorityLabel(formData.priority)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className='flex-shrink-0 p-6 pt-4 border-t border-white/10'>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors flex-1"
                      onClick={handleSubmit}
                    >
                      {task ? '保存修改' : '创建任务'}
                    </Button>
                    <Button
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-gray-700 hover:bg-gray-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                      onClick={onClose}
                    >
                      取消
                    </Button>
                  </div>
                </div>
              </DialogPanel>
            </motion.div>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
}
