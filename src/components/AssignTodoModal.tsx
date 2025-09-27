import React, { useState } from 'react';
import { IconX, IconUser, IconCalendar, IconFlag } from '@tabler/icons-react';
import type { TeamMember, CreateTeamTodoRequest } from '../types/teams';
import './AssignTodoModal.css';

interface AssignTodoModalProps {
    isOpen: boolean;
    onClose: () => void;
    members: TeamMember[];
    preselectedMemberId?: string;
    onAssign: (todo: CreateTeamTodoRequest) => void;
}

const AssignTodoModal: React.FC<AssignTodoModalProps> = ({
    isOpen,
    onClose,
    members,
    preselectedMemberId,
    onAssign
}) => {
    const [todoData, setTodoData] = useState<CreateTeamTodoRequest>({
        title: '',
        description: '',
        assigneeId: preselectedMemberId || '',
        priority: 'medium',
        notes: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Record<string, string> = {};

        if (!todoData.title.trim()) {
            newErrors.title = 'عنوان المهمة مطلوب';
        }

        if (!todoData.assigneeId) {
            newErrors.assigneeId = 'يجب اختيار عضو لإسناد المهمة';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        onAssign(todoData);
        handleClose();
    };

    const handleClose = () => {
        setTodoData({
            title: '',
            description: '',
            assigneeId: preselectedMemberId || '',
            priority: 'medium',
            notes: ''
        });
        setErrors({});
        onClose();
    };

    const selectedMember = members.find(m => m.id === todoData.assigneeId);

    return (
        <div className="assign-todo-overlay">
            <div className="assign-todo-modal">
                {/* Header */}
                <div className="modal-header">
                    <h3>إسناد مهمة جديدة</h3>
                    <button
                        className="close-button"
                        onClick={handleClose}
                        aria-label="إغلاق"
                    >
                        <IconX size={20} stroke={2} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="assign-form">
                    {/* Title */}
                    <div className="form-group">
                        <label htmlFor="todo-title">عنوان المهمة *</label>
                        <input
                            id="todo-title"
                            type="text"
                            value={todoData.title}
                            onChange={(e) => setTodoData({ ...todoData, title: e.target.value })}
                            placeholder="مثال: مراجعة التصميم الجديد"
                            className={errors.title ? 'error' : ''}
                        />
                        {errors.title && <span className="error-message">{errors.title}</span>}
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label htmlFor="todo-description">الوصف</label>
                        <textarea
                            id="todo-description"
                            value={todoData.description}
                            onChange={(e) => setTodoData({ ...todoData, description: e.target.value })}
                            placeholder="تفاصيل إضافية حول المهمة..."
                            rows={3}
                        />
                    </div>

                    {/* Assignee */}
                    <div className="form-group">
                        <label htmlFor="assignee">إسناد إلى *</label>
                        <div className="assignee-selector">
                            <select
                                id="assignee"
                                value={todoData.assigneeId}
                                onChange={(e) => setTodoData({ ...todoData, assigneeId: e.target.value })}
                                className={errors.assigneeId ? 'error' : ''}
                            >
                                <option value="">اختر عضو من الفريق</option>
                                {members.map((member) => (
                                    <option key={member.id} value={member.id}>
                                        {member.name}
                                    </option>
                                ))}
                            </select>
                            {selectedMember && (
                                <div className="selected-member">
                                    <IconUser size={16} stroke={2} />
                                    <span>{selectedMember.name}</span>
                                    <div
                                        className="status-dot"
                                        style={{
                                            backgroundColor: selectedMember.status === 'online' ? 'var(--success-green)' :
                                                selectedMember.status === 'busy' ? 'var(--warning-yellow)' :
                                                    'var(--light-purple)'
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                        {errors.assigneeId && <span className="error-message">{errors.assigneeId}</span>}
                    </div>

                    {/* Priority and Due Date */}
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="priority">الأولوية</label>
                            <div className="priority-selector">
                                <IconFlag size={16} stroke={2} />
                                <select
                                    id="priority"
                                    value={todoData.priority}
                                    onChange={(e) => setTodoData({
                                        ...todoData,
                                        priority: e.target.value as 'low' | 'medium' | 'high'
                                    })}
                                >
                                    <option value="low">منخفضة</option>
                                    <option value="medium">متوسطة</option>
                                    <option value="high">عالية</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="due-date">تاريخ الاستحقاق</label>
                            <div className="date-selector">
                                <IconCalendar size={16} stroke={2} />
                                <input
                                    id="due-date"
                                    type="date"
                                    value={todoData.dueDate ? todoData.dueDate.toISOString().split('T')[0] : ''}
                                    onChange={(e) => setTodoData({
                                        ...todoData,
                                        dueDate: e.target.value ? new Date(e.target.value) : undefined
                                    })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="form-group">
                        <label htmlFor="todo-notes">ملاحظات إضافية</label>
                        <textarea
                            id="todo-notes"
                            value={todoData.notes}
                            onChange={(e) => setTodoData({ ...todoData, notes: e.target.value })}
                            placeholder="أي ملاحظات أو تعليمات خاصة..."
                            rows={2}
                        />
                    </div>

                    {/* Attribution Notice */}
                    <div className="attribution-notice">
                        <p>ستظهر هذه المهمة مع "أضافها: المستخدم الحالي" في قائمة المهام</p>
                    </div>

                    {/* Actions */}
                    <div className="modal-actions">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="cancel-button"
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            className="assign-button"
                            disabled={!todoData.title.trim() || !todoData.assigneeId}
                        >
                            إسناد المهمة
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignTodoModal;