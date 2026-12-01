import React, { useEffect } from 'react';
import { FaTimes, FaLink, FaPlus, FaExchangeAlt, FaExclamationTriangle } from 'react-icons/fa';

export default function SharedListDialog({ shared, onClose, onAdd, onReplace, hasExisting }) {
    useEffect(() => {
        if (!shared) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shared, onClose]);

    if (!shared) return null;

    const tasks = shared.tasks || [];
    const subtaskCount = tasks.reduce((total, task) => total + (task.subtasks || []).length, 0);

    const buttonClass = 'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border';

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Shared task list"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-xl mx-4 max-h-[90vh] overflow-y-auto"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <FaLink className="text-emerald-500" /> Shared TaskMint list
                        </h3>
                        {!shared.error && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                {tasks.length} task{tasks.length === 1 ? '' : 's'} · {subtaskCount} subtask{subtaskCount === 1 ? '' : 's'}
                            </p>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close shared list dialog"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <FaTimes size={16} />
                    </button>
                </div>

                {shared.error ? (
                    <div className="rounded-xl border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-950/20 p-4 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
                        <FaExclamationTriangle className="mt-0.5 flex-shrink-0" />
                        <span>{shared.error}</span>
                    </div>
                ) : (
                    <>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                            Choose what to do. Your current list is not changed unless you pick an option below.
                        </p>
                        <ul className="space-y-2 mb-5">
                            {tasks.slice(0, 8).map((task, index) => (
                                <li
                                    key={`${index}-${task.text}`}
                                    className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 px-3 py-2"
                                >
                                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                                        <span className={task.isCompleted ? 'text-emerald-500' : 'text-gray-400'}>
                                            {task.isCompleted ? '[x]' : '[ ]'}
                                        </span>{' '}
                                        {task.text}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                        {task.priority} · {task.category}
                                        {(task.subtasks || []).length > 0 && ` · ${task.subtasks.length} subtask${task.subtasks.length === 1 ? '' : 's'}`}
                                    </p>
                                    {(task.subtasks || []).length > 0 && (
                                        <ul className="mt-1.5 space-y-0.5 pl-5 text-xs text-gray-600 dark:text-gray-300">
                                            {task.subtasks.slice(0, 5).map((subtask, subtaskIndex) => (
                                                <li key={`${index}-${subtaskIndex}-${subtask.text}`}>
                                                    <span className={subtask.isCompleted ? 'text-emerald-500' : 'text-gray-400'}>
                                                        {subtask.isCompleted ? '[x]' : '[ ]'}
                                                    </span>{' '}
                                                    {subtask.text}
                                                </li>
                                            ))}
                                            {task.subtasks.length > 5 && (
                                                <li className="text-gray-400">+ {task.subtasks.length - 5} more subtask{task.subtasks.length - 5 === 1 ? '' : 's'}</li>
                                            )}
                                        </ul>
                                    )}
                                </li>
                            ))}
                            {tasks.length > 8 && (
                                <li className="text-xs text-gray-500 dark:text-gray-400 text-center">
                                    + {tasks.length - 8} more task{tasks.length - 8 === 1 ? '' : 's'}
                                </li>
                            )}
                        </ul>
                    </>
                )}

                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        onClick={onClose}
                        className={`${buttonClass} bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-transparent`}
                    >
                        Cancel
                    </button>
                    {!shared.error && (
                        <>
                            <button
                                onClick={onAdd}
                                className={`${buttonClass} bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600`}
                            >
                                <FaPlus /> Add to my tasks
                            </button>
                            {hasExisting && (
                                <button
                                    onClick={onReplace}
                                    className={`${buttonClass} bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800/40`}
                                >
                                    <FaExchangeAlt /> Replace my list
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
