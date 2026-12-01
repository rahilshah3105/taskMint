import React, { useEffect, useState } from 'react';
import { useTodos } from '../hooks/useTodos';
import TodoInput from './TodoInput';
import TodoFilters from './TodoFilters';
import TodoList from './TodoList';
import TodoStats from './TodoStats';
import EditTaskModal from './EditTaskModal';
import SharedListDialog from './SharedListDialog';
import { clearShareHash, parseSharedHash, withFreshIds } from '../utils/shareList';

const Main = () => {
    const { editTodo, todos, setTodos } = useTodos();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedTodoToEdit, setSelectedTodoToEdit] = useState(null);
    const [incomingShare, setIncomingShare] = useState(null);
    const [isShareOpen, setIsShareOpen] = useState(false);

    useEffect(() => {
        const readShareHash = () => {
            const parsed = parseSharedHash(window.location.hash);
            if (parsed) {
                setIsShareOpen(false);
                setIncomingShare(parsed);
            }
        };
        readShareHash();
        window.addEventListener('hashchange', readShareHash);
        return () => window.removeEventListener('hashchange', readShareHash);
    }, []);

    const closeIncomingShare = () => {
        clearShareHash();
        setIncomingShare(null);
    };

    const handleAddSharedTasks = () => {
        if (!incomingShare?.tasks) return;
        setTodos((prev) => [...withFreshIds(incomingShare.tasks), ...prev]);
        closeIncomingShare();
    };

    const handleReplaceWithSharedTasks = () => {
        if (!incomingShare?.tasks) return;
        if (todos.length > 0 && !window.confirm('Replace your current task list with the shared list? This cannot be undone unless you have exported a backup.')) {
            return;
        }
        setTodos(withFreshIds(incomingShare.tasks));
        closeIncomingShare();
    };

    const handleEdit = (todo) => {
        setSelectedTodoToEdit(todo);
        setIsEditModalOpen(true);
    }

    return (
        <main style={{ paddingBottom: 28 }}>
            <header style={{ marginBottom: 26 }}>
                <span className="mint-eyebrow">Plan &middot; Prioritise &middot; Finish</span>
                <h1 className="mint-h1" style={{ marginTop: 8 }}>TaskMint</h1>
                <p className="mint-lead">
                    A fast developer todo list with priorities, categories, subtasks and due dates.
                    Your tasks stay in this browser, and you can export a JSON backup or share a list at any time.
                </p>
                <div className="mint-row" style={{ marginTop: 14 }}>
                    <span className="mint-badge mint-badge--success">Stored locally</span>
                    <span className="mint-badge">No sign-up</span>
                    <span className="mint-badge mint-badge--violet">JSON backup</span>
                    <span className="mint-badge mint-badge--violet">Shareable link</span>
                </div>
            </header>

            <TodoStats />

            <TodoInput />

            <div className="mint-card" style={{ marginTop: 24 }}>
                <div className="mint-between" style={{ marginBottom: 18 }}>
                    <h2 className="mint-card-title" style={{ margin: 0 }}>Your tasks</h2>
                </div>

                <TodoFilters
                    isShareOpen={isShareOpen}
                    onShareOpen={() => setIsShareOpen(true)}
                    onShareClose={() => setIsShareOpen(false)}
                />

                <TodoList onEdit={handleEdit} />
            </div>

            {/* Custom Task Editor Modal */}
            <EditTaskModal
                todo={selectedTodoToEdit}
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedTodoToEdit(null);
                }}
                onSave={editTodo}
            />

            <SharedListDialog
                shared={incomingShare}
                onClose={closeIncomingShare}
                onAdd={handleAddSharedTasks}
                onReplace={handleReplaceWithSharedTasks}
                hasExisting={todos.length > 0}
            />
        </main>
    )
}

export default Main
