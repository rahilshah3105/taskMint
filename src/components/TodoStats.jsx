import React from 'react';
import { useTodos } from '../hooks/useTodos';

const TodoStats = () => {
    const { stats } = useTodos();
    const percentage = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

    const items = [
        { label: 'Total tasks', value: stats.total, tone: 'default' },
        { label: 'Active tasks', value: stats.active, tone: 'violet' },
        { label: 'Completed', value: `${percentage}%`, tone: 'success' },
    ];

    return (
        <div className="mint-grid mint-grid-3" style={{ marginBottom: 24 }}>
            {items.map((item) => (
                <div
                    key={item.label}
                    className="mint-stat"
                    style={
                        item.tone === 'violet'
                            ? { borderColor: 'rgba(139, 92, 246, 0.35)', background: 'var(--mint-accent-2-soft)' }
                            : item.tone === 'success'
                                ? { borderColor: 'rgba(16, 185, 129, 0.35)', background: 'rgba(16, 185, 129, 0.08)' }
                                : undefined
                    }
                >
                    <div className="mint-stat-value">{item.value}</div>
                    <div className="mint-stat-label">{item.label}</div>
                </div>
            ))}
        </div>
    );
};

export default TodoStats;
