import React, { useRef, useEffect, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from "framer-motion";
import { useHaptic } from '../../hooks/useHaptic';

export default function Task({ task, sectionId, deleteTask, updateTask, onOpenModal }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: task.id,
        data: { sectionId },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [done, setDone] = useState(task.done || false);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!e.target.closest('.task-menu')) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        }
    }, []);

    const FONT_SIZE_CLASSES = {
        xs: "text-xs",
        sm: "text-sm",
        base: "text-base",
        lg: "text-lg",
        xl: "text-xl",
        "2xl": "text-2xl",
    };

    const handleToggleDone = (e) => {
        e.stopPropagation();
        const newDone = !done;
        setDone(newDone);
        updateTask(sectionId, task.id, { done: newDone, updatedAt: Date.now() });
    };

    const getPriorityLabel = (priority) => {
        const labels = { low: '低', medium: '中', high: '高' };
        return labels[priority] || '低';
    };

    const getPriorityBadgeColor = (priority) => {
        const colors = {
            low: 'bg-green-500/20 text-green-400 border-green-500/30',
            medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            high: 'bg-red-500/20 text-red-400 border-red-500/30',
        };
        return colors[priority] || colors.low;
    };

    const getPriorityBorderColor = (priority) => {
        const colors = {
            low: "border-green-500/40",
            medium: "border-yellow-500/40",
            high: "border-red-500/40",
        };
        return colors[priority] || colors.low;
    };

    const isOverdue = () => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return dueDate < today && !done;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    };

    const haptic = useHaptic();
    const wasDragging = useRef(false);

    useEffect(() => {
        if (isDragging && !wasDragging.current) {
            haptic(30);
        }
        wasDragging.current = isDragging;
    }, [isDragging, haptic]);

    const handleOpenModal = (e) => {
        e.stopPropagation();
        if (onOpenModal) {
            onOpenModal(task, sectionId);
        }
    };

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            className={`flex flex-col bg-black/10 rounded-lg p-2 mb-2 border-2 ${getPriorityBorderColor(task.priority)} ${
                isDragging ? "opacity-60 scale-105" : ""
            } ${done ? "opacity-60" : ""} transition-all duration-200`}
        >
            <div className='flex justify-between items-start gap-2'>
                <div className='flex items-start gap-2 flex-1 min-w-0'>
                    <input
                        type='checkbox'
                        checked={done}
                        onChange={handleToggleDone}
                        onPointerDown={(e) => e.stopPropagation()}
                        className='accent-green-500 w-4 h-4 cursor-pointer mt-1 flex-shrink-0'
                    />

                    <div 
                        className='flex-1 min-w-0 cursor-pointer'
                        onClick={handleOpenModal}
                        onPointerDown={(e) => e.stopPropagation()}
                    >
                        <motion.span
                            whileHover={{ opacity: 0.9 }}
                            className={`inline-block ${FONT_SIZE_CLASSES[task.fontSize] || "text-base"} ${
                                task.bold ? "font-bold" : "font-normal"
                            } ${done ? "line-through text-gray-500" : ""} break-words`}
                        >
                            {task.text}
                        </motion.span>
                    </div>
                </div>

                <div className='relative task-menu flex-shrink-0' onPointerDown={(e) => e.stopPropagation()}>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsMenuOpen(!isMenuOpen);
                        }}
                        className={`p-1.5 rounded-full text-sm hover:scale-110 transition-transform
                            ${isMenuOpen ? "bg-black/20" : "hover:bg-black/10"}
                        `}
                    >
                        ⚙️
                    </button>
                    <AnimatePresence>
                        {isMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className='absolute right-0 top-full mt-1 z-20 flex flex-col gap-2 bg-black/40 backdrop-blur-sm p-2 rounded-md shadow-lg border border-gray-400/30 min-w-[140px]'
                            >
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenModal(e);
                                        setIsMenuOpen(false);
                                    }}
                                    className='px-2 py-1 rounded text-sm text-white hover:bg-white/10 transition-colors text-left'
                                >
                                    ✏️ 编辑详情
                                </button>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteTask(sectionId, task.id);
                                    }}
                                    className='text-red-400 hover:bg-red-500/10 border border-red-500/30 rounded px-2 py-1 text-sm font-medium transition-colors'
                                >
                                    🗑️ 删除任务
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className='flex items-center gap-2 mt-2 ml-6 flex-wrap'>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium border ${getPriorityBadgeColor(task.priority)}`}>
                    {getPriorityLabel(task.priority)}
                </span>

                {task.dueDate && (
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                        isOverdue() 
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}>
                        📅 {formatDate(task.dueDate)}
                        {isOverdue() && ' ⚠️'}
                    </span>
                )}

                {task.description && (
                    <span className='inline-flex items-center px-1.5 py-0.5 rounded text-xs text-gray-400 bg-gray-500/10'>
                        📝 有描述
                    </span>
                )}
            </div>

            <div className='flex items-center gap-3 mt-1 ml-6 text-[10px] text-gray-500/80'>
                {task.updatedAt && (
                    <span>更新: {new Date(task.updatedAt).toLocaleDateString('zh-CN')}</span>
                )}
                <span>创建: {new Date(task.id).toLocaleDateString('zh-CN')}</span>
            </div>
        </div>
    );
}
