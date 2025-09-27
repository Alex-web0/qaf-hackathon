import React, { useState, useEffect, useRef } from 'react';
import type { MicroTask, UndoAction } from '../types';
import TaskPill from './TaskPill';
import TestPill from './TestPill';
import UndoSnackbar from './UndoSnackbar';
import { useQuickFeedback } from '../contexts/FeedbackContext';

import './VerticalStepper.css';

interface VerticalStepperProps {
    items: MicroTask[];
    onItemComplete: (id: string) => void;
    onItemUpdate: (item: MicroTask) => void;
}

const VerticalStepper: React.FC<VerticalStepperProps> = ({
    items,
    onItemComplete,
    onItemUpdate
}) => {
    const feedback = useQuickFeedback();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [undoAction, setUndoAction] = useState<UndoAction | null>(null);
    const currentTaskRef = useRef<HTMLDivElement>(null);

    // Auto-advance to next incomplete item (forced sequential)
    useEffect(() => {
        const nextIncompleteIndex = items.findIndex(item => !item.completed);
        if (nextIncompleteIndex !== -1) {
            // Set actual start time when task becomes current
            const currentItem = items[nextIncompleteIndex];
            if (!currentItem.actualStartTime) {
                const updatedItem: MicroTask = {
                    ...currentItem,
                    actualStartTime: new Date()
                };
                onItemUpdate(updatedItem);
            }
            setCurrentIndex(nextIncompleteIndex);
        }
    }, [items, onItemUpdate]);

    // Auto-scroll to current task when it changes
    useEffect(() => {
        if (currentTaskRef.current) {
            const currentTaskElement = currentTaskRef.current;

            // Scroll the current task into view with smooth behavior
            currentTaskElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
                inline: 'nearest'
            });
        }
    }, [currentIndex]);

    // Prevent clicking on non-current tasks
    const handleItemClick = (index: number) => {
        // Only allow interaction with current task
        if (index === currentIndex) {
            return; // Current task is always expanded, no action needed
        }
        // Ignore clicks on past/future tasks
    };

    const handleItemDoubleClick = (item: MicroTask, index: number) => {
        // Only allow double-click on current task
        if (!item.completed && index === currentIndex) {
            handleComplete(item);
        }
    };

    const handleComplete = (item: MicroTask) => {
        // Trigger feedback first
        console.log('VerticalStepper: Task completed, triggering feedback');
        feedback.taskCompleted();

        // Update item with completion timestamp
        const completedItem: MicroTask = {
            ...item,
            completed: true,
            completedAt: new Date(),
            actualStartTime: item.actualStartTime || new Date()
        };

        // Calculate duration for tasks
        if (item.type === 'task' && completedItem.actualStartTime) {
            (completedItem as any).duration = new Date().getTime() - completedItem.actualStartTime.getTime();
        }

        onItemUpdate(completedItem);

        setUndoAction({
            id: item.id,
            action: 'complete',
            timestamp: Date.now()
        });
        onItemComplete(item.id);
    };

    const handleUndo = () => {
        if (undoAction) {
            const item = items.find(i => i.id === undoAction.id);
            if (item) {
                onItemUpdate({ ...item, completed: false });
            }
            setUndoAction(null);
        }
    };

    const handleCloseSnackbar = () => {
        setUndoAction(null);
    };

    return (
        <div className="vertical-stepper">


            <div className="stepper-container">
                {/* Top spacer for better scrolling */}
                <div className="scroll-spacer top-spacer" />

                {items.map((item, index) => {
                    const isCurrent = index === currentIndex;
                    const isPast = index < currentIndex;

                    return (
                        <div key={item.id} className="stepper-item-wrapper">
                            {/* Connecting Line */}
                            {index < items.length - 1 && (
                                <div className={`connecting-line ${item.completed ? 'completed' : ''} ${isCurrent ? 'current-flowing' : index === currentIndex - 1 ? 'pulsing' : ''}`} />
                            )}

                            <div
                                className={`stepper-item ${isCurrent ? 'current' : isPast ? 'past' : 'future'
                                    } ${item.completed ? 'completed' : ''}`}
                                onClick={() => handleItemClick(index)}
                                onDoubleClick={() => handleItemDoubleClick(item, index)}
                                ref={isCurrent ? currentTaskRef : null}
                            >
                                {item.type === 'task' ? (
                                    <TaskPill
                                        task={item}
                                        isFocused={isCurrent}
                                        isCompact={!isCurrent}
                                        onComplete={() => handleComplete(item)}
                                        onUpdate={onItemUpdate}
                                    />
                                ) : (
                                    <TestPill
                                        test={item}
                                        isFocused={isCurrent}
                                        isCompact={!isCurrent}
                                        onComplete={() => handleComplete(item)}
                                        onUpdate={onItemUpdate}
                                    />
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Bottom spacer for better scrolling */}
                <div className="scroll-spacer bottom-spacer" />
            </div>

            {undoAction && (
                <UndoSnackbar
                    message="تم إكمال المهمة"
                    onUndo={handleUndo}
                    onClose={handleCloseSnackbar}
                />
            )}
        </div>
    );
};

export default VerticalStepper;