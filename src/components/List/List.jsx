import React, { useEffect, useState, useRef } from 'react';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { arrayMove } from '@dnd-kit/sortable';
import Section from '@/components/Section';
import TaskModal from '@/components/TaskModal';
import { motion, AnimatePresence } from "framer-motion";

export default function List({ sections, setSections, searchTerm, priorityFilter, statusFilter }) {
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [shake, setShake] = useState(false);
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const intervalRef = useRef(null);
    const [showPlaceholderDropdown, setShowPlaceholderDropdown] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTask, setCurrentTask] = useState(null);
    const [currentSectionId, setCurrentSectionId] = useState(null);

    const placeholderExamples = [
        "Backlog 🧠",
        "To Do ✏️",
        "In Progress ⚙️",
        "Review 👀",
        "Done ✅",
        "Bugs 🐞",
        "Ideas 💡",
        "Testing 🧪",
        "Blocked 🚧"
    ];

    const placeholder = placeholderExamples[placeholderIndex];

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [])

    useEffect(() => {
        if (!isPaused && !isMobile) {
            intervalRef.current = setInterval(() => {
                setPlaceholderIndex(prev => (prev + 1) % placeholderExamples.length);
            }, 3000);
        }

        return () => clearInterval(intervalRef.current);
    }, [isPaused, isMobile]);

    const pauseRotation = () => {
        setIsPaused(true);
        clearInterval(intervalRef.current);
        setTimeout(() => setIsPaused(false), 6000);
    };

    const createSection = (e) => {
        e.preventDefault();

        if (title.trim() === "") {
            setMessage("⚠️ Error! Needs input for section");

            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }

        const newSection = { id: Date.now(), title, tasks: [] }
        setSections([...sections, newSection])
        setTitle("")
        setMessage("")
    };

    const addTask = (sectionId, taskData) => {
        const newTask = {
            id: Date.now(),
            ...taskData,
            updatedAt: Date.now(),
        };

        setSections(
            sections.map(section => {
                if (section.id === sectionId) {
                    return {
                        ...section,
                        tasks: [...section.tasks, newTask]
                    }
                }
                return section
            })
        );
    };

    const deleteTask = (sectionId, taskId) => {
        setSections(sections.map(section => {
            if (section.id === sectionId) {
                return {
                    ...section,
                    tasks: section.tasks.filter(task => task.id !== taskId)
                }
            }
            return section
        }))
    };

    const deleteSection = (sectionId) => {
        setSections(sections.filter(section => section.id !== sectionId))
    };

    const updateTask = (sectionId, taskId, updatedFields) => {
        setSections(prevSections =>
            prevSections.map(section => {
                if (section.id !== sectionId) return section;
                return {
                    ...section,
                    tasks: section.tasks.map(task =>
                        task.id === taskId ? { ...task, ...updatedFields } : task
                    )
                };
            })
        )
    };

    const moveTask = (sourceSectionId, destinationSectionId, taskId, newTaskData) => {
        setSections(prevSections => {
            let taskToMove = null;

            const sectionsWithoutTask = prevSections.map(section => {
                if (section.id === sourceSectionId) {
                    taskToMove = section.tasks.find(t => t.id === taskId);
                    return {
                        ...section,
                        tasks: section.tasks.filter(t => t.id !== taskId)
                    };
                }
                return section;
            });

            if (!taskToMove) return prevSections;

            const updatedTask = newTaskData ? { ...taskToMove, ...newTaskData } : taskToMove;

            return sectionsWithoutTask.map(section => {
                if (section.id === destinationSectionId) {
                    return {
                        ...section,
                        tasks: [...section.tasks, updatedTask]
                    };
                }
                return section;
            });
        });
    };

    const handleDragEnd = (e) => {
        const { active, over } = e;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const isSectionDrag = sections.some((s) => s.id === activeId);

        if (isSectionDrag) {
            setSections((prevSections) => {
                const oldI = prevSections.findIndex((s) => s.id === activeId);
                const newI = prevSections.findIndex((s) => s.id === overId);

                if (oldI === -1 || newI === -1 || oldI === newI) {
                    return prevSections;
                }

                return arrayMove(prevSections, oldI, newI);
            });
            return;
        }

        setSections((prevSections) => {
            const findSectionInState = (taskId) => {
                for (const section of prevSections) {
                    if (section.tasks.find((t) => t.id === taskId)) {
                        return section;
                    }
                }
                return null;
            };

            const sourceSection = findSectionInState(activeId);
            const destinationSection =
                findSectionInState(overId) || prevSections.find((s) => s.id === overId);

            if (!sourceSection || !destinationSection) {
                return prevSections;
            }

            const activeTask = sourceSection.tasks.find((t) => t.id === activeId);
            if (!activeTask) {
                return prevSections;
            }

            if (sourceSection.id !== destinationSection.id) {
                return prevSections.map((section) => {
                    if (section.id === sourceSection.id) {
                        return {
                            ...section,
                            tasks: section.tasks.filter((t) => t.id !== activeId),
                        };
                    }
                    if (section.id === destinationSection.id) {
                        return {
                            ...section,
                            tasks: [...section.tasks, { ...activeTask }],
                        };
                    }
                    return section;
                });
            } else {
                const oldI = sourceSection.tasks.findIndex((t) => t.id === activeId);
                const newI = sourceSection.tasks.findIndex((t) => t.id === overId);

                if (oldI === -1 || newI === -1 || oldI === newI) {
                    return prevSections;
                }

                return prevSections.map((section) =>
                    section.id === sourceSection.id
                        ? {
                            ...section,
                            tasks: arrayMove(section.tasks, oldI, newI),
                        }
                        : section
                );
            }
        });
    };

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(TouchSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    const handleKeyDown = (e) => {
        if (e.key === "Tab") {
            e.preventDefault();
            setTitle(placeholder);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            pauseRotation();
            setPlaceholderIndex(prev => (prev + 1) % placeholderExamples.length);
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            pauseRotation();
            setPlaceholderIndex(prev => (prev - 1 + placeholderExamples.length) % placeholderExamples.length);
        }
    };

    const handleOpenTaskModal = (task, sectionId) => {
        setCurrentTask(task);
        setCurrentSectionId(sectionId);
        setIsModalOpen(true);
    };

    const handleCloseTaskModal = () => {
        setIsModalOpen(false);
        setCurrentTask(null);
        setCurrentSectionId(null);
    };

    const handleSaveTask = (existingTask, taskData, targetSectionId) => {
        if (existingTask) {
            if (targetSectionId !== currentSectionId) {
                moveTask(currentSectionId, targetSectionId, existingTask.id, taskData);
            } else {
                updateTask(currentSectionId, existingTask.id, taskData);
            }
        } else {
            addTask(targetSectionId, taskData);
        }
    };

    const applyFilters = (task) => {
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const matchesText = task.text?.toLowerCase().includes(searchLower);
            const matchesDescription = task.description?.toLowerCase().includes(searchLower);
            if (!matchesText && !matchesDescription) {
                return false;
            }
        }

        if (priorityFilter && priorityFilter !== 'all') {
            if (task.priority !== priorityFilter) {
                return false;
            }
        }

        if (statusFilter && statusFilter !== 'all') {
            if (statusFilter === 'done' && !task.done) {
                return false;
            }
            if (statusFilter === 'pending' && task.done) {
                return false;
            }
            if (statusFilter === 'overdue') {
                if (!task.dueDate) return false;
                const dueDate = new Date(task.dueDate);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (dueDate >= today || task.done) return false;
            }
        }

        return true;
    };

    const filteredSections = sections.map(section => ({
        ...section,
        tasks: section.tasks.filter(applyFilters),
    }));

    const hasActiveFilters = searchTerm || (priorityFilter && priorityFilter !== 'all') || (statusFilter && statusFilter !== 'all');

    const sectionsToDisplay = hasActiveFilters
        ? filteredSections.filter(s => s.tasks.length > 0)
        : filteredSections;

    return (
        <div className='min-h-screen p-4 w-full'>
            <div className='flex justify-center mb-10'>
                <form onSubmit={createSection} className='flex flex-col sm:flex-row items-center gap-4  bg-white/20 p-4 rounded-2xl shadow-lg w-full max-w-3xl dark:bg-zinc-300'>
                    <div className="relative">
                        <motion.input
                            type="text"
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value)
                                setShowPlaceholderDropdown(false);
                            }}
                            onKeyDown={handleKeyDown}
                            className='bg-white/40 rounded-2xl p-4 sm:p-4 text-lg dark:bg-white'
                            animate={shake ? { x: [0, -10, 10, -10, 10, 0] } : { x: 0 }}
                            transition={{ duration: 0.5 }}
                            placeholder="Write section title..."
                        />

                        {!title && !isMobile && (
                            <AnimatePresence mode='wait'>
                                <motion.span
                                    key={placeholder}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 0.5, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className='absolute left-4 top-4 text-gray-500 select-none cursor-pointer'
                                    onClick={() => setTitle(placeholder)}
                                >
                                    {placeholder}
                                </motion.span>
                            </AnimatePresence>
                        )}

                        {isMobile && !title && (
                            <motion.button
                                type='button'
                                onClick={() => setShowPlaceholderDropdown(prev => !prev)}
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.9 }}
                                className='absolute left-12 top-1 p-3 backdrop-blur-md bg-white/30 dark:bg-zinc-700/40 border border-white/20 dark:border-zinc-600/30 rounded-xl shadow-sm text-lg text-gray-700 dark:text-gray-200'
                            >
                                ✨
                            </motion.button>
                        )}

                        <AnimatePresence>
                            {showPlaceholderDropdown && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className='absolute left-0 top-full mt-1 bg-white dark:bg-zinc-700 border rounded-lg shadow-md z-10 w-full'
                                >
                                    {placeholderExamples.map((ph, i) => (
                                        <div
                                            key={i}
                                            className='px-4 py-2 hover:bg-gray-200 dark:hover:bg-zinc-600 cursor-pointer'
                                            onClick={() => {
                                                setTitle(ph)
                                                setShowPlaceholderDropdown(false);
                                            }}
                                        >
                                            {ph}
                                        </div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className='flex flex-wrap gap-4 mt-2 text-sm text-gray-700 dark:text-gray-800'>
                            <span className='flex items-center gap-1'>
                                Press <kbd className="kbd kbd-sm">Tab</kbd>
                                to fill placeholder
                            </span>
                            <span className='flex items-center gap-1'>
                                Press <kbd className="kbd kbd-sm">▲</kbd>
                                to choose previous placeholder
                            </span>
                            <span className='flex items-center gap-1'>
                                Press <kbd className="kbd kbd-sm">▼</kbd>
                                to choose next placeholder
                            </span>
                            <span className='flex items-center gap-1'>
                                Press <kbd className="kbd kbd-sm">Enter</kbd>
                                to add new section
                            </span>
                        </div>
                    </div>
                    <button
                        type='submit'
                        className='
                            flex-none w-16 h-16 sm:w-12 sm:h-12
                        text-white text-4xl rounded-full
                        bg-blue-500 hover:bg-blue-600 active:scale-95
                        dark:bg-zinc-700 dark:hover:bg-zinc-800 
                            shadow-md transition-transform transform hover:scale-110
                            leading-none pb-[5px] font-semibold cursor-pointer
                        '
                    >+</button>
                </form>
            </div>

            <AnimatePresence>
                {message && (
                    <motion.p
                        key="error-message"
                        initial={{ opacity: 0, y: -10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.9 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className='text-red-400 text-xl font-semibold mb-8'>
                        {message}
                    </motion.p>
                )}
            </AnimatePresence>

            {hasActiveFilters && sectionsToDisplay.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='text-center py-12'
                >
                    <p className='text-xl text-gray-500 dark:text-gray-400'>
                        没有找到符合筛选条件的任务
                    </p>
                </motion.div>
            )}

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext
                    items={sectionsToDisplay.map(s => s.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {sectionsToDisplay.map((section) => {
                            const originalSection = sections.find(s => s.id === section.id);
                            return (
                                <Section
                                    key={section.id}
                                    section={originalSection}
                                    filteredTasks={hasActiveFilters ? section.tasks : undefined}
                                    deleteTask={deleteTask}
                                    updateTask={updateTask}
                                    deleteSection={deleteSection}
                                    sections={sections}
                                    onOpenTaskModal={handleOpenTaskModal}
                                />
                            );
                        })}
                    </div>
                </SortableContext>
            </DndContext>

            <TaskModal
                isOpen={isModalOpen}
                onClose={handleCloseTaskModal}
                task={currentTask}
                sectionId={currentSectionId}
                sections={sections}
                onSave={handleSaveTask}
            />
        </div>
    );
}
