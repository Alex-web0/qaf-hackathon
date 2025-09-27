import React, { useEffect } from 'react';
import './UndoSnackbar.css';

interface UndoSnackbarProps {
    message: string;
    onUndo: () => void;
    onClose: () => void;
    duration?: number;
}

const UndoSnackbar: React.FC<UndoSnackbarProps> = ({
    message,
    onUndo,
    onClose,
    duration = 5000
}) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const handleUndo = () => {
        onUndo();
        onClose();
    };

    return (
        <div className="undo-snackbar">
            <div className="snackbar-content">
                <span className="snackbar-message">{message}</span>
                <div className="snackbar-actions">
                    <button className="undo-btn" onClick={handleUndo}>
                        تراجع
                    </button>
                    <button className="close-btn" onClick={onClose}>
                        ✕
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UndoSnackbar;