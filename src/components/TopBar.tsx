import React from 'react';
import { IconUsers } from '@tabler/icons-react';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import './TopBar.css';

interface TopBarProps {
    onAddTask: () => void;
    onTeamsClick: () => void;
    onMenuClick?: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onAddTask, onTeamsClick, onMenuClick }) => {
    const feedback = useQuickFeedback();

    const handleMenuClick = () => {
        feedback.sound('click');
        onMenuClick?.();
    };

    const handleTeamsClick = () => {
        feedback.sound('click');
        onTeamsClick();
    };

    const handleAddTaskClick = () => {
        feedback.sound('click');
        onAddTask();
    };

    return (
        <div className="top-bar">
            {/* Menu Button - Circular Icon */}
            <button
                className="menu-button"
                onClick={handleMenuClick}
                aria-label="القائمة"
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                        d="M3 12h18M3 6h18M3 18h18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>

            <div className="top-bar-actions">
                {/* Teams Button - Circular Icon */}
                <button
                    className="teams-button"
                    onClick={handleTeamsClick}
                    aria-label="الفرق"
                >
                    <IconUsers size={20} stroke={2} />
                </button>

                {/* Add Task Button - Filled Text Button */}
                <button
                    className="add-task-button"
                    onClick={handleAddTaskClick}
                >
                    إضافة مهمة
                </button>
            </div>
        </div>
    );
};

export default TopBar;