import React from 'react';
import { IconArrowRight } from '@tabler/icons-react';
import VerticalStepper from './VerticalStepper';
import type { MicroTask } from '../types';
import './MicroTasksFlow.css';

interface MicroTasksFlowProps {
    tasks: MicroTask[];
    onClose: () => void;
    onTaskComplete: (id: string) => void;
    onTaskUpdate: (task: MicroTask) => void;
}

const MicroTasksFlow: React.FC<MicroTasksFlowProps> = ({
    tasks,
    onClose,
    onTaskComplete,
    onTaskUpdate
}) => {
    const completedTasks = tasks.filter(task => task.completed).length;
    const totalTasks = tasks.length;
    const currentTaskIndex = tasks.findIndex(task => !task.completed);

    return (
        <div className="micro-tasks-flow">
            {/* Header */}
            <header className="flow-header">
                <button
                    className="back-button"
                    onClick={onClose}
                    aria-label="العودة للشاشة الرئيسية"
                >
                    <IconArrowRight size={20} />
                </button>

                <div className="flow-header-content">
                    <h1 className="flow-title">نسقلي</h1>
                    <p className="flow-subtitle">مهام صغيرة، إنجازات كبيرة</p>
                </div>

                <div className="flow-header-stats">
                    <div className="flow-stat-item">
                        <span className="flow-stat-number">{completedTasks}</span>
                        <span className="flow-stat-label">مكتملة</span>
                    </div>
                    <div className="flow-stat-item">
                        <span className="flow-stat-number">{totalTasks - completedTasks}</span>
                        <span className="flow-stat-label">متبقية</span>
                    </div>
                    <div className="flow-stat-item">
                        <span className="flow-stat-number">{currentTaskIndex + 1}</span>
                        <span className="flow-stat-label">الحالية</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flow-main">
                <VerticalStepper
                    items={tasks}
                    onItemComplete={onTaskComplete}
                    onItemUpdate={onTaskUpdate}
                />
            </main>
        </div>
    );
};

export default MicroTasksFlow;