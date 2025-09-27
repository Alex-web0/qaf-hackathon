import React, { useEffect, useState } from 'react';
import {
    IconCheck,
    IconX,
    IconAlertTriangle,
    IconInfoCircle,
    IconSparkles
} from '@tabler/icons-react';
import { useFeedback } from '../contexts/FeedbackContext';
import type { FeedbackConfig } from '../types/feedback';
import './FeedbackToast.css';

interface FeedbackToastProps {
    config: FeedbackConfig;
    onClose: () => void;
}

const FeedbackToast: React.FC<FeedbackToastProps> = ({ config, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        // Animate in
        const timer = setTimeout(() => setIsVisible(true), 10);
        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(() => {
            onClose();
        }, 300); // Match exit animation duration
    };

    const getIcon = () => {
        switch (config.type) {
            case 'success':
                return <IconCheck size={20} />;
            case 'error':
                return <IconX size={20} />;
            case 'warning':
                return <IconAlertTriangle size={20} />;
            case 'info':
                return <IconInfoCircle size={20} />;
            default:
                return <IconInfoCircle size={20} />;
        }
    };

    const getAnimationIcon = () => {
        switch (config.visual?.animationType) {
            case 'checkmark':
                return <IconCheck size={32} className="animation-icon checkmark" />;
            case 'cross':
                return <IconX size={32} className="animation-icon cross" />;
            case 'warning':
                return <IconAlertTriangle size={32} className="animation-icon warning" />;
            case 'info':
                return <IconInfoCircle size={32} className="animation-icon info" />;
            case 'pulse':
                return <IconSparkles size={32} className="animation-icon pulse" />;
            default:
                return null;
        }
    };

    if (!config.visual?.showToast) return null;

    return (
        <div className={`feedback-toast-overlay ${config.visual.position}`}>
            <div
                className={`feedback-toast ${config.type} ${isVisible ? 'visible' : ''} ${isExiting ? 'exiting' : ''} ${config.visual.animationType}`}
                onClick={handleClose}
            >
                {/* Background animation for shake effect */}
                {config.visual?.animationType === 'shake' && (
                    <div className="shake-background" />
                )}

                {/* Main content */}
                <div className="toast-content">
                    {/* Icon */}
                    <div className="toast-icon">
                        {getIcon()}
                    </div>

                    {/* Text content */}
                    <div className="toast-text">
                        {config.title && (
                            <div className="toast-title">{config.title}</div>
                        )}
                        {config.message && (
                            <div className="toast-message">{config.message}</div>
                        )}
                    </div>

                    {/* Close button */}
                    <button
                        className="toast-close"
                        onClick={handleClose}
                        aria-label="إغلاق"
                    >
                        <IconX size={16} />
                    </button>
                </div>

                {/* Animation overlay for center animations */}
                {config.visual?.showAnimation && config.visual?.position === 'center' && (
                    <div className="animation-overlay">
                        {getAnimationIcon()}
                    </div>
                )}

                {/* Progress bar for auto-hide */}
                {config.autoHide && config.duration && (
                    <div
                        className="toast-progress"
                        style={{ animationDuration: `${config.duration}ms` }}
                    />
                )}
            </div>
        </div>
    );
};

// Main feedback display component
const FeedbackDisplay: React.FC = () => {
    const { state, clearFeedback } = useFeedback();

    if (!state.currentFeedback) return null;

    return (
        <FeedbackToast
            config={state.currentFeedback}
            onClose={clearFeedback}
        />
    );
};

export default FeedbackDisplay;