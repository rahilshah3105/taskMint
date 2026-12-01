import React, { useEffect, useMemo, useState } from 'react';
import { FaTimes, FaShareAlt, FaCopy, FaLink, FaFileExport } from 'react-icons/fa';
import { buildShareData, copyToClipboard } from '../utils/shareList';

export default function ShareDialog({ isOpen, onClose, todos }) {
    const data = useMemo(
        () => (isOpen ? buildShareData(todos) : null),
        [isOpen, todos]
    );
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || !data) return null;

    const subtaskCount = data.tasks.reduce((total, task) => total + task.subtasks.length, 0);

    const notify = (text) => {
        setMessage(text);
        window.setTimeout(() => setMessage(''), 3500);
    };

    const selectExactValue = (value) => {
        const dialog = document.querySelector('[role="dialog"][aria-label="Share task list"]');
        const field = Array.from(dialog?.querySelectorAll('input[readonly], textarea[readonly]') || [])
            .find((element) => element.value === value);
        if (field) {
            field.focus();
            field.select();
        }
    };

    const handleCopy = async (value, label) => {
        const copied = await copyToClipboard(value);
        if (copied) {
            notify(`${label} copied to clipboard.`);
        } else {
            selectExactValue(value);
            notify('Copy was blocked — the exact value is selected below. Press Ctrl/Cmd+C to copy it.');
        }
    };

    const handleNativeShare = async () => {
        if (!navigator.share) {
            await handleCopy(data.text, 'List text');
            return;
        }
        try {
            await navigator.share({
                title: 'TaskMint shared list',
                text: data.text,
                ...(data.link ? { url: data.link } : {}),
            });
            notify('Shared.');
        } catch (error) {
            if (error?.name !== 'AbortError') {
                await handleCopy(data.text, 'List text');
            }
        }
    };

    const buttonClass = 'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border';
    const secondaryButton = `${buttonClass} bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-transparent`;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Share task list"
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <FaShareAlt className="text-emerald-500" /> Share task list
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {data.tasks.length} task{data.tasks.length === 1 ? '' : 's'} · {subtaskCount} subtask{subtaskCount === 1 ? '' : 's'} · includes priority, category, due date and completion state
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close share dialog"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <FaTimes size={16} />
                    </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-5">
                    <button
                        onClick={handleNativeShare}
                        className={`${buttonClass} bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600`}
                    >
                        <FaShareAlt /> Share…
                    </button>
                    <button onClick={() => handleCopy(data.text, 'List text')} className={secondaryButton}>
                        <FaCopy /> Copy text
                    </button>
                    <button onClick={() => handleCopy(data.json, 'JSON')} className={secondaryButton}>
                        <FaFileExport /> Copy JSON
                    </button>
                    <button
                        onClick={() => handleCopy(data.link, 'Share link')}
                        disabled={!data.link}
                        className={`${secondaryButton} disabled:opacity-50 disabled:cursor-not-allowed`}
                        title={data.tooLongForLink ? 'This list is too long for a link' : 'Copy shareable link'}
                    >
                        <FaLink /> Copy link
                    </button>
                </div>

                {message && (
                    <p className="mb-4 text-sm font-medium text-emerald-600 dark:text-emerald-400" role="status">
                        {message}
                    </p>
                )}

                <label className="block text-sm font-semibold text-gray-750 dark:text-gray-300 mb-1.5">
                    Shareable link
                </label>
                <input
                    type="text"
                    readOnly
                    value={data.link || 'List is too long for a link — use text or JSON instead.'}
                    onFocus={(event) => event.target.select()}
                    className="w-full mb-4 text-xs px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />

                {data.usesPublicUrl && (
                    <p className="-mt-2 mb-4 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        This link points to the public TaskMint site, so it works outside your local preview.
                    </p>
                )}

                <label className="block text-sm font-semibold text-gray-750 dark:text-gray-300 mb-1.5">
                    Readable text
                </label>
                <textarea
                    readOnly
                    rows={7}
                    value={data.text}
                    onFocus={(event) => event.target.select()}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />

                <label className="block text-sm font-semibold text-gray-750 dark:text-gray-300 mb-1.5 mt-4">
                    JSON payload
                </label>
                <textarea
                    readOnly
                    rows={7}
                    value={data.json}
                    onFocus={(event) => event.target.select()}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />

                <p className="mt-4 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    Share links contain your task text inside the URL. Only send them to people you trust. JSON copied here can be pasted back through TaskMint’s Import button.
                </p>
            </div>
        </div>
    );
}
