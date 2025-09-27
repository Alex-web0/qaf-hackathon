import React from 'react';
import { createPortal } from 'react-dom';
import type { MicroTask } from '../types';
import './TaskDetails.css';

interface TaskDetailsProps {
    task: MicroTask;
    isOpen: boolean;
    onClose: () => void;
}

const TaskDetails: React.FC<TaskDetailsProps> = ({ task, isOpen, onClose }) => {
    if (!isOpen) return null;

    const formatDateTime = (date: Date) => {
        return date.toLocaleString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    // const formatTime = (date: Date) => {
    //     return date.toLocaleTimeString('ar-SA', {
    //         hour: '2-digit',
    //         minute: '2-digit',
    //         hour12: false
    //     });
    // };

    const calculateDuration = (start?: Date, end?: Date) => {
        if (!start || !end) return null;
        const diff = end.getTime() - start.getTime();
        const minutes = Math.floor(diff / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        if (minutes > 0) {
            return `${minutes} دقيقة و ${seconds} ثانية`;
        }
        return `${seconds} ثانية`;
    };

    const getStatusColor = () => {
        if (!task.completed) return 'var(--primary-purple)';

        if (task.type === 'task') {
            const plannedEnd = new Date(task.endTime);
            const actualEnd = task.completedAt;
            if (actualEnd && actualEnd <= plannedEnd) {
                return '#4CAF50'; // Green for on-time
            } else {
                return '#FF9800'; // Orange for late
            }
        }
        return 'var(--accent-purple)';
    };

    return createPortal(
        <div className="task-details-overlay" onClick={onClose}>
            <div className="task-details-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">
                        {task.type === 'task' ? task.title : 'تقييم الرفاهية'}
                    </h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="modal-content">
                    {task.type === 'task' ? (
                        <>
                            <div className="detail-section">
                                <h3>تفاصيل المهمة</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">العنوان:</span>
                                        <span className="detail-value">{task.title}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">الوصف:</span>
                                        <span className="detail-value">{task.subtitle}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">الأيقونة:</span>
                                        <span className="detail-value detail-icon">{task.icon || '📋'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h3>التوقيتات المخططة</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">وقت البداية المخطط:</span>
                                        <span className="detail-value">{formatDateTime(new Date(task.startTime))}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">وقت النهاية المخطط:</span>
                                        <span className="detail-value">{formatDateTime(new Date(task.endTime))}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">المدة المخططة:</span>
                                        <span className="detail-value">
                                            {calculateDuration(new Date(task.startTime), new Date(task.endTime))}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {task.completed && (
                                <div className="detail-section">
                                    <h3>التوقيتات الفعلية</h3>
                                    <div className="detail-grid">
                                        {task.actualStartTime && (
                                            <div className="detail-item">
                                                <span className="detail-label">وقت البداية الفعلي:</span>
                                                <span className="detail-value">{formatDateTime(task.actualStartTime)}</span>
                                            </div>
                                        )}
                                        {task.completedAt && (
                                            <div className="detail-item">
                                                <span className="detail-label">وقت الإكمال:</span>
                                                <span className="detail-value">{formatDateTime(task.completedAt)}</span>
                                            </div>
                                        )}
                                        {task.actualStartTime && task.completedAt && (
                                            <div className="detail-item">
                                                <span className="detail-label">المدة الفعلية:</span>
                                                <span className="detail-value">
                                                    {calculateDuration(task.actualStartTime, task.completedAt)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="detail-section">
                                <h3>تفاصيل التقييم</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <span className="detail-label">السؤال:</span>
                                        <span className="detail-value">{task.question}</span>
                                    </div>
                                    {task.rating && (
                                        <div className="detail-item">
                                            <span className="detail-label">التقييم:</span>
                                            <span className="detail-value">
                                                {task.rating === 1 && '😢 سيء جداً'}
                                                {task.rating === 2 && '😕 سيء'}
                                                {task.rating === 3 && '😐 متوسط'}
                                                {task.rating === 4 && '😊 جيد'}
                                                {task.rating === 5 && '😄 ممتاز'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {task.completed && (
                                <div className="detail-section">
                                    <h3>تفاصيل الإكمال</h3>
                                    <div className="detail-grid">
                                        {task.actualStartTime && (
                                            <div className="detail-item">
                                                <span className="detail-label">وقت البداية:</span>
                                                <span className="detail-value">{formatDateTime(task.actualStartTime)}</span>
                                            </div>
                                        )}
                                        {task.completedAt && (
                                            <div className="detail-item">
                                                <span className="detail-label">وقت الإكمال:</span>
                                                <span className="detail-value">{formatDateTime(task.completedAt)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div className="status-section">
                        <div className="status-indicator" style={{ backgroundColor: getStatusColor() }}>
                            <span className="status-text">
                                {task.completed ? 'مكتملة' : 'غير مكتملة'}
                                {task.type === 'task' && task.completed && task.completedAt && (
                                    task.completedAt <= new Date(task.endTime) ? ' في الوقت المحدد' : ' متأخرة'
                                )}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="close-modal-btn" onClick={onClose}>
                        إغلاق
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default TaskDetails;