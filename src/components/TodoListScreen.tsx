import React, { useState } from 'react';
import { IconArrowRight } from '@tabler/icons-react';
import './TodoListScreen.css';

interface Todo {
    id: string;
    raw_text: string;
    notes?: string;
    source: 'manual' | 'voice' | 'platform';
    priority: 'low' | 'medium' | 'high';
    category?: string;
    created_at: Date;
    status: 'pending' | 'processing' | 'ready' | 'active';
    extracted_tasks?: any[]; // Will be populated by server
}

interface TodoListScreenProps {
    todos: Todo[];
    onClose: () => void;
    onStartMicroTasks: (todoId?: string) => void;
}

const TodoListScreen: React.FC<TodoListScreenProps> = ({
    todos,
    onClose,
    onStartMicroTasks
}) => {
    const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'var(--error-red)';
            case 'medium':
                return 'var(--primary-purple)';
            case 'low':
                return 'var(--accent-purple)';
            default:
                return 'var(--light-purple)';
        }
    };

    const getPriorityLabel = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'عالية';
            case 'medium':
                return 'متوسطة';
            case 'low':
                return 'منخفضة';
            default:
                return priority;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'pending':
                return 'في الانتظار';
            case 'processing':
                return 'جاري المعالجة';
            case 'ready':
                return 'جاهزة';
            case 'active':
                return 'نشطة';
            default:
                return status;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
                return 'var(--medium-purple)';
            case 'processing':
                return 'var(--accent-purple)';
            case 'ready':
                return 'var(--success-green)';
            case 'active':
                return 'var(--neon-purple)';
            default:
                return 'var(--light-purple)';
        }
    };

    const handleTodoClick = (todo: Todo) => {
        setSelectedTodo(todo);
    };

    const handleStartTasks = (todoId?: string) => {
        onStartMicroTasks(todoId);
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="todo-list-screen">
            {/* Header */}
            <div className="todo-header">
                <button
                    className="back-button"
                    onClick={onClose}
                    aria-label="العودة"
                >
                    <IconArrowRight size={20} />
                </button>
                <h1 className="todo-title">قائمة المهام</h1>
                <div className="todo-count">
                    {todos.length} مهمة
                </div>
            </div>

            {/* Content */}
            <div className="todo-content">
                {todos.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📝</div>
                        <h3 className="empty-title">لا توجد مهام بعد</h3>
                        <p className="empty-description">
                            ابدأ بإضافة مهمة جديدة من الشاشة الرئيسية
                        </p>
                    </div>
                ) : (
                    <div className="todo-list">
                        {todos.map((todo) => (
                            <div
                                key={todo.id}
                                className="todo-item"
                                onClick={() => handleTodoClick(todo)}
                            >
                                <div className="todo-main">
                                    <div className="todo-text">
                                        <p className="todo-raw-text">
                                            {todo.raw_text.length > 100
                                                ? `${todo.raw_text.substring(0, 100)}...`
                                                : todo.raw_text
                                            }
                                        </p>
                                        {todo.notes && (
                                            <p className="todo-notes">
                                                ملاحظات: {todo.notes.length > 50
                                                    ? `${todo.notes.substring(0, 50)}...`
                                                    : todo.notes
                                                }
                                            </p>
                                        )}
                                    </div>

                                    <div className="todo-meta">
                                        <div className="todo-tags">
                                            <span
                                                className="priority-tag"
                                                style={{ borderColor: getPriorityColor(todo.priority) }}
                                            >
                                                {getPriorityLabel(todo.priority)}
                                            </span>

                                            <span
                                                className="status-tag"
                                                style={{
                                                    borderColor: getStatusColor(todo.status),
                                                    color: getStatusColor(todo.status)
                                                }}
                                            >
                                                {getStatusLabel(todo.status)}
                                            </span>

                                            {todo.category && (
                                                <span className="category-tag">
                                                    {todo.category}
                                                </span>
                                            )}
                                        </div>

                                        <div className="todo-date">
                                            {formatDate(todo.created_at)}
                                        </div>
                                    </div>
                                </div>

                                {todo.status === 'ready' && (
                                    <button
                                        className="start-tasks-button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleStartTasks(todo.id);
                                        }}
                                    >
                                        بدء المهام
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Todo Detail Modal */}
            {selectedTodo && (
                <div className="todo-detail-backdrop" onClick={() => setSelectedTodo(null)}>
                    <div className="todo-detail-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="detail-header">
                            <h3 className="detail-title">تفاصيل المهمة</h3>
                            <button
                                className="detail-close"
                                onClick={() => setSelectedTodo(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="detail-content">
                            <div className="detail-section">
                                <h4 className="section-title">النص الأصلي</h4>
                                <p className="section-text">{selectedTodo.raw_text}</p>
                            </div>

                            {selectedTodo.notes && (
                                <div className="detail-section">
                                    <h4 className="section-title">الملاحظات</h4>
                                    <p className="section-text">{selectedTodo.notes}</p>
                                </div>
                            )}

                            <div className="detail-meta">
                                <div className="meta-item">
                                    <span className="meta-label">الأولوية:</span>
                                    <span
                                        className="meta-value priority"
                                        style={{ color: getPriorityColor(selectedTodo.priority) }}
                                    >
                                        {getPriorityLabel(selectedTodo.priority)}
                                    </span>
                                </div>

                                <div className="meta-item">
                                    <span className="meta-label">الحالة:</span>
                                    <span
                                        className="meta-value status"
                                        style={{ color: getStatusColor(selectedTodo.status) }}
                                    >
                                        {getStatusLabel(selectedTodo.status)}
                                    </span>
                                </div>

                                {selectedTodo.category && (
                                    <div className="meta-item">
                                        <span className="meta-label">الفئة:</span>
                                        <span className="meta-value">{selectedTodo.category}</span>
                                    </div>
                                )}

                                <div className="meta-item">
                                    <span className="meta-label">تاريخ الإنشاء:</span>
                                    <span className="meta-value">{formatDate(selectedTodo.created_at)}</span>
                                </div>
                            </div>

                            {selectedTodo.status === 'ready' && (
                                <button
                                    className="detail-start-button"
                                    onClick={() => {
                                        handleStartTasks(selectedTodo.id);
                                        setSelectedTodo(null);
                                    }}
                                >
                                    بدء تنفيذ المهام
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TodoListScreen;