import React, { createContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import confetti from 'canvas-confetti';

export const TodoContext = createContext();

const SORT_VALUES = new Set(['created', 'dueDate', 'priority', 'custom']);
const SORT_STORAGE_KEY = 'taskmint-sortBy';

function readSavedSort() {
    try {
        const saved = localStorage.getItem(SORT_STORAGE_KEY);
        return SORT_VALUES.has(saved) ? saved : 'created';
    } catch {
        return 'created';
    }
}

export const TodoProvider = ({ children }) => {
    const [todos, setTodos] = useState(() => {
        const saved = localStorage.getItem('todos');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Migration logic for old data structure
                return parsed.map(t => ({
                    ...t,
                    text: t.text || t.todo || "", // Handle legacy 'todo' property
                    priority: t.priority || "Medium",
                    category: t.category || "Personal",
                    subtasks: t.subtasks || [] // Handle legacy subtasks missing
                }));
            } catch (e) {
                console.error("Failed to parse todos", e);
                return [];
            }
        }
        return [];
    });
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('all'); // all, active, completed
    const [sortBy, setSortBy] = useState(readSavedSort); // created, dueDate, priority, custom

    useEffect(() => {
        localStorage.setItem('todos', JSON.stringify(todos));
    }, [todos]);

    useEffect(() => {
        localStorage.setItem(SORT_STORAGE_KEY, sortBy);
    }, [sortBy]);

    const addTodo = (text, priority = 'Medium', category = 'Personal', dueDate = '') => {
        const newTodo = {
            id: uuidv4(),
            text,
            isCompleted: false,
            priority, // Low, Medium, High
            category,
            dueDate,
            createdAt: new Date().toISOString(),
            subtasks: []
        };
        setTodos((prev) => [newTodo, ...prev]);
    };

    const deleteTodo = (id) => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
    };

    const toggleTodo = (id) => {
        setTodos((prev) => {
            const newTodos = prev.map((todo) =>
                todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo
            );

            // Check if all completed for confetti
            const allCompleted = newTodos.length > 0 && newTodos.every(t => t.isCompleted);
            if (allCompleted) {
                confetti({
                    particleCount: 100,
                    style: { zIndex: 1000 },
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
            return newTodos;
        });
    };

    const editTodo = (id, newText, newPriority, newCategory, newDueDate) => {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === id ? { ...todo, text: newText, priority: newPriority, category: newCategory, dueDate: newDueDate } : todo
            )
        );
    };

    const addSubtask = (todoId, text) => {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === todoId
                    ? {
                          ...todo,
                          subtasks: [
                              ...(todo.subtasks || []),
                              { id: uuidv4(), text, isCompleted: false },
                          ],
                      }
                    : todo
            )
        );
    };

    const editSubtask = (todoId, subtaskId, text) => {
        const cleanText = String(text || '').trim();
        if (!cleanText) return;
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === todoId
                    ? {
                          ...todo,
                          subtasks: (todo.subtasks || []).map((sub) =>
                              sub.id === subtaskId ? { ...sub, text: cleanText } : sub
                          ),
                      }
                    : todo
            )
        );
    };

    const toggleSubtask = (todoId, subtaskId) => {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === todoId
                    ? {
                          ...todo,
                          subtasks: (todo.subtasks || []).map((sub) =>
                              sub.id === subtaskId ? { ...sub, isCompleted: !sub.isCompleted } : sub
                          ),
                      }
                    : todo
            )
        );
    };

    const deleteSubtask = (todoId, subtaskId) => {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === todoId
                    ? {
                          ...todo,
                          subtasks: (todo.subtasks || []).filter((sub) => sub.id !== subtaskId),
                      }
                    : todo
            )
        );
    };

    const reorderSubtasks = (todoId, sourceId, targetId) => {
        if (!todoId || !sourceId || !targetId || sourceId === targetId) return;
        setTodos((prev) =>
            prev.map((todo) => {
                if (todo.id !== todoId) return todo;
                const subtasks = todo.subtasks || [];
                const from = subtasks.findIndex((sub) => sub.id === sourceId);
                const to = subtasks.findIndex((sub) => sub.id === targetId);
                if (from < 0 || to < 0 || from === to) return todo;
                const next = [...subtasks];
                const [moved] = next.splice(from, 1);
                next.splice(to, 0, moved);
                return { ...todo, subtasks: next };
            })
        );
    };

    const moveSubtaskBy = (todoId, subtaskId, offset, orderedIds = []) => {
        const ids = orderedIds.length
            ? orderedIds
            : (todos.find((todo) => todo.id === todoId)?.subtasks || []).map((sub) => sub.id);
        const index = ids.indexOf(subtaskId);
        const targetId = ids[index + offset];
        if (targetId) reorderSubtasks(todoId, subtaskId, targetId);
    };

    const clearCompletedTodos = () => {
        setTodos((prev) => prev.filter((todo) => !todo.isCompleted));
    };

    const reorderTodos = (sourceId, targetId, visibleIds = []) => {
        if (!sourceId || !targetId || sourceId === targetId) return;
        setSortBy('custom');
        setTodos((prev) => {
            const visible = visibleIds.length
                ? visibleIds.filter((id) => prev.some((todo) => todo.id === id))
                : prev.map((todo) => todo.id);
            const from = visible.indexOf(sourceId);
            const to = visible.indexOf(targetId);
            if (from < 0 || to < 0 || from === to) return prev;

            const nextVisible = [...visible];
            const [moved] = nextVisible.splice(from, 1);
            nextVisible.splice(to, 0, moved);

            const byId = new Map(prev.map((todo) => [todo.id, todo]));
            const reorderedVisible = nextVisible.map((id) => byId.get(id)).filter(Boolean);
            const visibleSet = new Set(visible);
            let cursor = 0;
            return prev.map((todo) =>
                visibleSet.has(todo.id) ? reorderedVisible[cursor++] : todo
            );
        });
    };

    const moveTodoBy = (id, offset, visibleIds = []) => {
        const visible = visibleIds.length ? visibleIds : todos.map((todo) => todo.id);
        const index = visible.indexOf(id);
        const targetId = visible[index + offset];
        if (targetId) reorderTodos(id, targetId, visible);
    };

    const normalizedQuery = query.trim().toLowerCase();

    const filteredTodos = todos
        .filter((todo) => {
            const todoText = (todo.text || "").toLowerCase();
            const subtasks = todo.subtasks || [];
            const matchesQuery =
                !normalizedQuery ||
                todoText.includes(normalizedQuery) ||
                subtasks.some((sub) => (sub.text || "").toLowerCase().includes(normalizedQuery));
            const matchesFilter =
                filter === 'all'
                    ? true
                    : filter === 'active'
                        ? !todo.isCompleted
                        : todo.isCompleted;
            return matchesQuery && matchesFilter;
        })
        .map((todo) => {
            if (!normalizedQuery || (todo.text || "").toLowerCase().includes(normalizedQuery)) {
                return todo;
            }
            const matchedSubtaskIds = (todo.subtasks || [])
                .filter((sub) => (sub.text || "").toLowerCase().includes(normalizedQuery))
                .map((sub) => sub.id);
            return { ...todo, matchedSubtaskIds };
        });

    const priorityWeights = { High: 3, Medium: 2, Low: 1 };

    const sortedTodos = sortBy === 'custom'
        ? filteredTodos
        : [...filteredTodos].sort((a, b) => {
            if (sortBy === 'dueDate') {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            }
            if (sortBy === 'priority') {
                return priorityWeights[b.priority] - priorityWeights[a.priority];
            }
            // default 'created'
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

    const stats = {
        total: todos.length,
        completed: todos.filter((t) => t.isCompleted).length,
        active: todos.filter((t) => !t.isCompleted).length,
    };

    return (
        <TodoContext.Provider
            value={{
                todos,
                filteredTodos: sortedTodos,
                query,
                setQuery,
                filter,
                setFilter,
                sortBy,
                setSortBy,
                addTodo,
                deleteTodo,
                toggleTodo,
                editTodo,
                addSubtask,
                editSubtask,
                toggleSubtask,
                deleteSubtask,
                reorderSubtasks,
                moveSubtaskBy,
                clearCompletedTodos,
                reorderTodos,
                moveTodoBy,
                stats,
                setTodos
            }}
        >
            {children}
        </TodoContext.Provider>
    );
};

