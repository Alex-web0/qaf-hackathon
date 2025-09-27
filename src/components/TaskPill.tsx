import React, { useState, useEffect } from 'react';
import type { Task } from '../types';
import { playNotificationSound, showBrowserNotification } from '../utils/notifications';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import TaskDetails from './TaskDetails';
import './TaskPill.css';

interface TaskPillProps {
    task: Task;
    isFocused: boolean;
    isCompact?: boolean;
    onComplete: () => void;
    onUpdate: (task: Task) => void;
}

const TaskPill: React.FC<TaskPillProps> = ({
    task,
    isFocused,
    isCompact = false,
    onComplete,
    onUpdate: _onUpdate
}) => {
    const feedback = useQuickFeedback();
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [isOvertime, setIsOvertime] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [alertsSent, setAlertsSent] = useState({
        halfway: false,
        almostDone: false
    });

    useEffect(() => {
        if (!isFocused || task.completed) return;

        const updateTimer = () => {
            const now = new Date();
            const startTime = new Date(task.startTime);
            const endTime = new Date(task.endTime);
            const totalDuration = endTime.getTime() - startTime.getTime();
            const diff = endTime.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeLeft('');
                setIsOvertime(true);
                return;
            }

            setIsOvertime(false);
            const minutes = Math.floor(diff / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            if (minutes > 0) {
                setTimeLeft(`${minutes}د ${seconds}ث`);
            } else {
                setTimeLeft(`${seconds}ث`);
            }

            // Time-based alerts
            const elapsed = now.getTime() - startTime.getTime();
            const halfwayPoint = totalDuration * 0.5;
            const almostDonePoint = totalDuration * 0.8;

            if (elapsed >= halfwayPoint && !alertsSent.halfway) {
                playNotificationSound('warning');
                showBrowserNotification('نسقلي - تنبيه', 'وصلت لمنتصف الوقت المحدد للمهمة');
                setAlertsSent(prev => ({ ...prev, halfway: true }));
            }

            if (elapsed >= almostDonePoint && !alertsSent.almostDone) {
                playNotificationSound('urgent');
                showBrowserNotification('نسقلي - تحذير', 'الوقت على وشك الانتهاء!');
                setAlertsSent(prev => ({ ...prev, almostDone: true }));
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [isFocused, task.completed, task.startTime, task.endTime, alertsSent]);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('ar-SA', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    const handleMarkDone = (e: React.MouseEvent) => {
        e.stopPropagation();

        // Trigger feedback before completing
        console.log('Task completed, triggering feedback');
        feedback.taskCompleted();

        onComplete();
    };

    const handleViewDetails = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowDetails(true);
    };

    const handleCloseDetails = () => {
        setShowDetails(false);
    };



    // Compact view for non-focused tasks
    if (isCompact) {
        return (
            <>
                <div
                    className={`task-pill compact ${task.completed ? 'completed clickable' : ''}`}
                    onClick={task.completed ? handleViewDetails : undefined}
                >
                    <div className="compact-content">
                        <div className="task-icon">{task.icon || '📋'}</div>
                        <div className="compact-info">
                            <h4 className="compact-title">{task.title}</h4>
                            {task.completed && (
                                <span className="view-details-hint">انقر لعرض التفاصيل</span>
                            )}
                        </div>
                    </div>
                </div>

                <TaskDetails
                    task={task}
                    isOpen={showDetails}
                    onClose={handleCloseDetails}
                />
            </>
        );
    }

    return (
        <div className={`task-pill ${isFocused ? 'focused' : 'unfocused'} ${task.completed ? 'completed' : ''} ${isOvertime ? 'overtime' : ''}`}>
            <div className="pill-content">
                {/* Icon */}
                <div className="task-icon">
                    {task.icon || '📋'}
                </div>

                {/* Main Content */}
                <div className="task-info">
                    <h3 className="task-title">{task.title}</h3>
                    <p className="task-subtitle">{task.subtitle}</p>

                    {isFocused && !task.completed && (
                        <div className="task-details">
                            <div className="time-info">
                                <span className="time-range">
                                    {formatTime(new Date(task.startTime))} - {formatTime(new Date(task.endTime))}
                                </span>
                            </div>

                            {isOvertime ? (
                                <div className="overtime-message">
                                    <span className="overtime-text">انتهى الوقت، هل أنهيت المهمة؟</span>
                                </div>
                            ) : timeLeft ? (
                                <div className="timer">
                                    <span className="timer-label">متبقي:</span>
                                    <span className="timer-value">{timeLeft}</span>
                                </div>
                            ) : null}
                        </div>
                    )}
                </div>

                {/* Actions - Only for focused task */}
                {isFocused && !task.completed && (
                    <div className="task-actions">
                        <button
                            className="action-btn complete-btn"
                            onClick={handleMarkDone}
                            title="إكمال المهمة"
                        >
                            ✓
                        </button>
                    </div>
                )}

                {/* Completion Indicator */}
                {task.completed && (
                    <div className="completion-indicator" onClick={handleViewDetails} title="انقر لعرض التفاصيل">
                        <span className="check-icon">✓</span>
                    </div>
                )}
            </div>

            <TaskDetails
                task={task}
                isOpen={showDetails}
                onClose={handleCloseDetails}
            />
        </div>
    );
};

export default TaskPill;