import React from 'react';
import './CenterPointer.css';

interface CenterPointerProps {
    isActive: boolean;
}

const CenterPointer: React.FC<CenterPointerProps> = ({ isActive }) => {
    return (
        <div className={`center-pointer ${isActive ? 'active' : ''}`}>
            <div className="pointer-arrow">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                    <path
                        d="M20 5 L35 20 L25 20 L25 35 L15 35 L15 20 L5 20 Z"
                        fill="currentColor"
                        className="arrow-shape"
                    />
                </svg>
            </div>
            <div className="pointer-glow"></div>
        </div>
    );
};

export default CenterPointer;