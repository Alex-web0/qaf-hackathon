import React, { useEffect, useState } from 'react';
import type { MicroTask } from '../types';
import './CenterTaskBubble.css';

interface CenterTaskBubbleProps {
    currentTask?: MicroTask | null;
    onTap: () => void;
    isEmpty: boolean;
}

const CenterTaskBubble: React.FC<CenterTaskBubbleProps> = ({
    currentTask,
    onTap,
    isEmpty
}) => {
    const [isAnimating, setIsAnimating] = useState(!isEmpty);
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [isOvertime, setIsOvertime] = useState(false);

    useEffect(() => {
        setIsAnimating(!isEmpty);
    }, [isEmpty]);

    // Countdown timer for current task
    useEffect(() => {
        if (!currentTask || currentTask.type !== 'task' || currentTask.completed) {
            setTimeLeft('');
            setIsOvertime(false);
            return;
        }

        const updateTimer = () => {
            const now = new Date();
            const endTime = new Date(currentTask.endTime);
            const diff = endTime.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeLeft('منتهية');
                setIsOvertime(true);
                return;
            }

            setIsOvertime(false);
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            if (hours > 0) {
                setTimeLeft(`${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            } else if (minutes > 0) {
                setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
            } else {
                setTimeLeft(`${seconds}s`);
            }
        };

        // Update immediately
        updateTimer();

        // Update every second
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [currentTask]);

    const getTaskIcon = () => {
        if (!currentTask) return '✨';

        if (currentTask.type === 'task') {
            return currentTask.icon || '📋';
        } else {
            return '💭'; // For test/wellbeing questions
        }
    };

    const getTaskTitle = () => {
        if (!currentTask) return 'ابدأ مهمة جديدة';

        if (currentTask.type === 'task') {
            return currentTask.title;
        } else {
            return 'سؤال الرفاهية';
        }
    };

    const getBubbleClass = () => {
        let baseClass = 'center-bubble';
        if (isAnimating) {
            baseClass += ' active';
        }
        if (isEmpty) {
            baseClass += ' empty';
        }
        return baseClass;
    };

    return (
        <div className="center-bubble-container">
            {/* Outer Glow Rings */}
            <div className={`glow-ring ring-1 ${isAnimating ? 'active' : ''}`}></div>
            <div className={`glow-ring ring-2 ${isAnimating ? 'active' : ''}`}></div>
            <div className={`glow-ring ring-3 ${isAnimating ? 'active' : ''}`}></div>

            {/* Floating Particles */}
            {isAnimating && (
                <>
                    <div className="particle particle-1"></div>
                    <div className="particle particle-2"></div>
                    <div className="particle particle-3"></div>
                    <div className="particle particle-4"></div>
                    <div className="particle particle-5"></div>
                    <div className="particle particle-6"></div>
                </>
            )}

            {/* Main Bubble */}
            <button
                className={getBubbleClass()}
                onClick={onTap}
                aria-label={isEmpty ? 'بدء مهمة جديدة' : 'الانتقال إلى المهام الصغيرة'}
            >
                {/* Inner Content */}
                <div className="bubble-content">
                    <div className="task-icon">{getTaskIcon()}</div>
                    {currentTask && (
                        <div className="task-preview">
                            <div className="task-title">{getTaskTitle()}</div>
                            {currentTask.type === 'task' && timeLeft && (
                                <div className={`task-countdown ${isOvertime ? 'overtime' : ''}`}>
                                    {timeLeft}
                                </div>
                            )}
                            {currentTask.type === 'task' && !timeLeft && (
                                <div className="task-time">
                                    {new Date(currentTask.startTime).toLocaleTimeString('ar-SA', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: false
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Ripple Effect */}
                <div className="ripple-effect"></div>
            </button>

            {/* Quick Add Affordance */}
            {isEmpty && (
                <div className="quick-add-hint">
                    <p>اضغط لبدء المهام أو إضافة مهمة سريعة</p>
                </div>
            )}
        </div>
    );
};

export default CenterTaskBubble;