import React, { forwardRef, useEffect, useState } from 'react';
import { useTodos } from '../hooks/useTodos';
import { FaTrash, FaEdit, FaChevronDown, FaChevronUp, FaPlus, FaGripVertical, FaCheck, FaTimes } from 'react-icons/fa';
import { MdCheckBox, MdCheckBoxOutlineBlank, MdPlaylistAddCheck } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const TodoItem = forwardRef(({
    todo,
    onEdit,
    isDragging,
    isDropTarget,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
    onMove,
}, ref) => {
    const {
        toggleTodo,
        deleteTodo,
        addSubtask,
        editSubtask,
        toggleSubtask,
        deleteSubtask,
        reorderSubtasks,
        moveSubtaskBy,
        query,
    } = useTodos();
    const [isSubtasksExpanded, setIsSubtasksExpanded] = useState(false);
    const [newSubtaskText, setNewSubtaskText] = useState('');
    const [editingSubtaskId, setEditingSubtaskId] = useState(null);
    const [editingSubtaskText, setEditingSubtaskText] = useState('');
    const [draggingSubtaskId, setDraggingSubtaskId] = useState(null);
    const [dropTargetSubtaskId, setDropTargetSubtaskId] = useState(null);

    const priorityColors = {
        Low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        High: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    };

    const categoryColors = {
        Personal: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
        Work: 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
        Shopping: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-500',
        Fitness: 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400',
    };

    const subtasks = todo.subtasks || [];
    const totalSubtasks = subtasks.length;
    const completedSubtasks = subtasks.filter(s => s.isCompleted).length;
    const matchedSubtaskIds = todo.matchedSubtaskIds || [];
    const hasSubtaskMatch = matchedSubtaskIds.length > 0;
    const isOverdue = todo.dueDate && !todo.isCompleted && new Date(todo.dueDate) < new Date().setHours(0, 0, 0, 0);

    useEffect(() => {
        if (hasSubtaskMatch) setIsSubtasksExpanded(true);
    }, [hasSubtaskMatch, query]);

    const highlightText = (text) => {
        const needle = (query || '').trim();
        const value = text || '';
        if (!needle) return value;
        const index = value.toLowerCase().indexOf(needle.toLowerCase());
        if (index === -1) return value;
        return (
            <>
                {value.slice(0, index)}
                <mark className="rounded bg-yellow-200 px-0.5 text-gray-900 dark:bg-yellow-500/30 dark:text-yellow-100">
                    {value.slice(index, index + needle.length)}
                </mark>
                {value.slice(index + needle.length)}
            </>
        );
    };

    const handleAddSubtaskSubmit = (e) => {
        e.preventDefault();
        if (!newSubtaskText.trim()) return;
        addSubtask(todo.id, newSubtaskText.trim());
        setNewSubtaskText('');
    };

    const handleEditSubtask = (sub) => {
        setEditingSubtaskId(sub.id);
        setEditingSubtaskText(sub.text || '');
        setIsSubtasksExpanded(true);
    };

    const handleSaveSubtask = () => {
        if (!editingSubtaskId || !editingSubtaskText.trim()) return;
        editSubtask(todo.id, editingSubtaskId, editingSubtaskText);
        setEditingSubtaskId(null);
        setEditingSubtaskText('');
    };

    const handleCancelSubtask = () => {
        setEditingSubtaskId(null);
        setEditingSubtaskText('');
    };

    const resetSubtaskDrag = () => {
        setDraggingSubtaskId(null);
        setDropTargetSubtaskId(null);
    };

    const handleSubtaskDragStart = (event, sub) => {
        event.stopPropagation();
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('application/x-taskmint-subtask', sub.id);
        setDraggingSubtaskId(sub.id);
    };

    const handleSubtaskDragOver = (event, sub) => {
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = 'move';
        setDropTargetSubtaskId(sub.id);
    };

    const handleSubtaskDrop = (event, sub) => {
        event.preventDefault();
        event.stopPropagation();
        const sourceId = event.dataTransfer.getData('application/x-taskmint-subtask');
        if (sourceId) reorderSubtasks(todo.id, sourceId, sub.id);
        resetSubtaskDrag();
    };

    const handleSubtaskDragEnd = (event) => {
        event.stopPropagation();
        resetSubtaskDrag();
    };

    const handleDragStart = (event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', todo.id);
        onDragStart?.(todo.id);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        const sourceId = event.dataTransfer?.getData('text/plain');
        onDrop?.(sourceId, todo.id);
    };

    return (
        <motion.div
            layout
            ref={ref}
            draggable
            onDragStart={handleDragStart}
            onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                onDragOver?.(todo.id);
            }}
            onDragLeave={() => onDragLeave?.(todo.id)}
            onDrop={handleDrop}
            onDragEnd={() => onDragEnd?.()}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className={clsx(
                'flex flex-col p-4 mb-3 bg-gray-100 dark:bg-slate-800 rounded-xl shadow-sm border transition-all duration-200',
                'border-gray-300 dark:border-gray-700 hover:shadow-md',
                isDragging && 'opacity-50 ring-2 ring-emerald-400/60',
                isDropTarget && 'ring-2 ring-blue-500/70 border-blue-400 dark:border-blue-500'
            )}
        >
            {/* Top Info Row */}
            <div className="group flex flex-col sm:flex-row items-center justify-between w-full gap-4">
                <div className="flex items-center gap-4 w-full sm:w-auto overflow-hidden">
                    <button
                        type="button"
                        tabIndex={0}
                        className="p-1 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-grab active:cursor-grabbing flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 rounded"
                        title="Drag to reorder, or focus and press arrow keys"
                        aria-label="Reorder task"
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowUp') {
                                event.preventDefault();
                                onMove?.(todo.id, -1);
                            } else if (event.key === 'ArrowDown') {
                                event.preventDefault();
                                onMove?.(todo.id, 1);
                            }
                        }}
                    >
                        <FaGripVertical size={16} />
                    </button>
                    <button
                        onClick={() => toggleTodo(todo.id)}
                        className="text-2xl text-gray-400 hover:text-primary-500 transition-colors flex-shrink-0"
                        aria-label="Toggle Complete Status"
                    >
                        {todo.isCompleted ? (
                            <MdCheckBox className="text-emerald-500 dark:text-emerald-400" />
                        ) : (
                            <MdCheckBoxOutlineBlank />
                        )}
                    </button>
 
                    <div className="flex flex-col overflow-hidden">
                        <span
                            className={clsx(
                                'text-lg font-medium truncate transition-all duration-200',
                                todo.isCompleted ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-gray-200'
                            )}
                        >
                            {highlightText(todo.text)}
                        </span>
                        <div className="flex flex-wrap gap-2 text-xs mt-1">
                            <span className={clsx('px-2 py-0.5 rounded-md font-medium', priorityColors[todo.priority])}>
                                {todo.priority}
                            </span>
                            <span className={clsx('px-2 py-0.5 rounded-md font-medium', categoryColors[todo.category] || 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300')}>
                                {todo.category}
                            </span>
                            {todo.dueDate && (
                                <span className={clsx("flex items-center gap-1", isOverdue ? "text-red-500 dark:text-red-400 font-semibold" : "text-gray-500 dark:text-gray-400")}>
                                    Due: {new Date(todo.dueDate).toLocaleDateString()}
                                    {isOverdue && <span className="px-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-[9px] uppercase font-black rounded">Overdue</span>}
                                </span>
                            )}
                            {totalSubtasks > 0 && (
                                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                                    <MdPlaylistAddCheck className="text-base" /> {completedSubtasks}/{totalSubtasks}
                                </span>
                            )}
                            {hasSubtaskMatch && (
                                <span className="px-2 py-0.5 rounded-md font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                                    Subtask match
                                </span>
                            )}
                        </div>
                        {totalSubtasks > 0 && (
                            <div className="w-full bg-gray-200 dark:bg-slate-700 h-1 rounded-full mt-2 overflow-hidden max-w-[150px]" title={`${Math.round((completedSubtasks / totalSubtasks) * 100)}% completed`}>
                                <div
                                    className="bg-emerald-500 dark:bg-emerald-400 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Action Controls */}
                <div className="flex items-center justify-end gap-2 w-full sm:w-auto opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200 border-t sm:border-t-0 pt-2 sm:pt-0">
                    <button
                        onClick={() => setIsSubtasksExpanded(!isSubtasksExpanded)}
                        className={clsx(
                            "p-2 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1 text-sm font-medium",
                            isSubtasksExpanded && "text-primary-600 dark:text-primary-400 bg-gray-200 dark:bg-slate-700"
                        )}
                        title="Toggle Subtasks"
                    >
                        {isSubtasksExpanded ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                        <span className="text-xs">Subtasks</span>
                    </button>
                    <button
                        onClick={() => onEdit(todo)}
                        className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        title="Edit Task"
                    >
                        <FaEdit />
                    </button>
                    <button
                        onClick={() => deleteTodo(todo.id)}
                        className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Delete Task"
                    >
                        <FaTrash />
                    </button>
                </div>
            </div>

            {/* Collapsible Subtask Panel */}
            <AnimatePresence>
                {isSubtasksExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-3 pt-3 border-t border-gray-200 dark:border-gray-700"
                    >
                        {/* Subtask List */}
                        <div className="space-y-1.5 pl-8">
                            {subtasks.length === 0 ? (
                                <p className="text-xs text-gray-500 dark:text-gray-400 italic">No subtasks added yet.</p>
                            ) : (
                                subtasks.map((sub) => (
                                    <div
                                        key={sub.id}
                                        draggable={editingSubtaskId !== sub.id}
                                        onDragStart={(event) => handleSubtaskDragStart(event, sub)}
                                        onDragOver={(event) => handleSubtaskDragOver(event, sub)}
                                        onDragLeave={(event) => {
                                            event.stopPropagation();
                                            setDropTargetSubtaskId((current) => (current === sub.id ? null : current));
                                        }}
                                        onDrop={(event) => handleSubtaskDrop(event, sub)}
                                        onDragEnd={handleSubtaskDragEnd}
                                        className={clsx(
                                            'flex items-center justify-between group/sub py-1 px-2 rounded-lg transition-colors',
                                            'hover:bg-gray-200/50 dark:hover:bg-slate-700/50',
                                            draggingSubtaskId === sub.id && 'opacity-50 ring-1 ring-emerald-400/60',
                                            dropTargetSubtaskId === sub.id && draggingSubtaskId !== sub.id && 'ring-1 ring-blue-500/70 bg-blue-50/60 dark:bg-blue-900/20'
                                        )}
                                    >
                                        {editingSubtaskId === sub.id ? (
                                            <div className="flex items-center gap-1.5 flex-grow">
                                                <input
                                                    autoFocus
                                                    type="text"
                                                    value={editingSubtaskText}
                                                    onChange={(e) => setEditingSubtaskText(e.target.value)}
                                                    onBlur={handleSaveSubtask}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleSaveSubtask();
                                                        } else if (e.key === 'Escape') {
                                                            e.preventDefault();
                                                            handleCancelSubtask();
                                                        }
                                                    }}
                                                    className="flex-grow text-xs px-2 py-1 rounded-lg border border-emerald-400 bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                                                    aria-label="Edit subtask text"
                                                />
                                                <button
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    onClick={handleSaveSubtask}
                                                    className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded"
                                                    title="Save subtask"
                                                >
                                                    <FaCheck size={12} />
                                                </button>
                                                <button
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    onClick={handleCancelSubtask}
                                                    className="p-1 text-gray-500 hover:text-red-500 rounded"
                                                    title="Cancel edit"
                                                >
                                                    <FaTimes size={12} />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        className="p-0.5 text-gray-300 hover:text-emerald-500 dark:hover:text-emerald-400 cursor-grab active:cursor-grabbing flex-shrink-0 focus:outline-none focus:ring-1 focus:ring-emerald-400/50 rounded"
                                                        title="Drag to reorder subtask, or focus and press arrow keys"
                                                        aria-label="Reorder subtask"
                                                        onKeyDown={(event) => {
                                                            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                                                                event.preventDefault();
                                                                event.stopPropagation();
                                                                moveSubtaskBy(
                                                                    todo.id,
                                                                    sub.id,
                                                                    event.key === 'ArrowUp' ? -1 : 1,
                                                                    subtasks.map((item) => item.id)
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        <FaGripVertical size={11} />
                                                    </button>
                                                    <button
                                                        onClick={() => toggleSubtask(todo.id, sub.id)}
                                                        className="text-lg text-gray-400 hover:text-emerald-500 transition-colors"
                                                    >
                                                        {sub.isCompleted ? (
                                                            <MdCheckBox className="text-emerald-500 dark:text-emerald-400" />
                                                        ) : (
                                                            <MdCheckBoxOutlineBlank />
                                                        )}
                                                    </button>
                                                    <span className={clsx(
                                                        'text-sm transition-all duration-200',
                                                        sub.isCompleted ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-200'
                                                    )}>
                                                        {highlightText(sub.text)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleEditSubtask(sub)}
                                                        className="opacity-100 sm:opacity-0 sm:group-hover/sub:opacity-100 text-gray-400 hover:text-blue-500 p-1 rounded transition-opacity"
                                                        title="Edit Subtask"
                                                        aria-label="Edit Subtask"
                                                    >
                                                        <FaEdit size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteSubtask(todo.id, sub.id)}
                                                        className="opacity-100 sm:opacity-0 sm:group-hover/sub:opacity-100 text-gray-400 hover:text-red-500 p-1 rounded transition-opacity"
                                                        title="Delete Subtask"
                                                    >
                                                        <FaTrash size={12} />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Subtask Input Form */}
                        <form onSubmit={handleAddSubtaskSubmit} className="mt-3 flex items-center gap-2 pl-8">
                            <input
                                type="text"
                                value={newSubtaskText}
                                onChange={(e) => setNewSubtaskText(e.target.value)}
                                placeholder="Add checklist subtask..."
                                className="flex-grow text-xs px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                            />
                            <button
                                type="submit"
                                disabled={!newSubtaskText.trim()}
                                className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center transition-colors"
                            >
                                <FaPlus size={10} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
});

export default TodoItem;

