import React, { useState } from 'react';
import type { Test } from '../types';
import TaskDetails from './TaskDetails';
import './TestPill.css';

interface TestPillProps {
    test: Test;
    isFocused: boolean;
    isCompact?: boolean;
    onComplete: () => void;
    onUpdate: (test: Test) => void;
}

const TestPill: React.FC<TestPillProps> = ({
    test,
    isFocused,
    isCompact = false,
    onComplete,
    onUpdate
}) => {
    const [selectedRating, setSelectedRating] = useState<number>(test.rating || 0);
    const [showDetails, setShowDetails] = useState(false);

    const wellbeingEmojis = [
        { rating: 1, emoji: '😢', label: 'سيء جداً' },
        { rating: 2, emoji: '😕', label: 'سيء' },
        { rating: 3, emoji: '😐', label: 'متوسط' },
        { rating: 4, emoji: '😊', label: 'جيد' },
        { rating: 5, emoji: '😄', label: 'ممتاز' }
    ];

    const handleRatingSelect = (rating: number) => {
        setSelectedRating(rating);
        const updatedTest: Test = {
            ...test,
            rating,
            completed: true,
            completedAt: new Date(),
            actualStartTime: test.actualStartTime || new Date()
        };
        onUpdate(updatedTest);
        onComplete();
    };

    const handleViewDetails = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowDetails(true);
    };

    const handleCloseDetails = () => {
        setShowDetails(false);
    };

    // Compact view for non-focused tests
    if (isCompact) {
        return (
            <>
                <div
                    className={`test-pill compact ${test.completed ? 'completed clickable' : ''}`}
                    onClick={test.completed ? handleViewDetails : undefined}
                >
                    <div className="compact-content">
                        <div className="test-icon">💭</div>
                        <div className="compact-info">
                            <h4 className="compact-title">تقييم الرفاهية</h4>
                            {test.completed && test.rating && (
                                <span className="rating-preview">
                                    {test.rating === 1 && '😢'}
                                    {test.rating === 2 && '😕'}
                                    {test.rating === 3 && '😐'}
                                    {test.rating === 4 && '😊'}
                                    {test.rating === 5 && '😄'}
                                </span>
                            )}
                            {test.completed && (
                                <span className="view-details-hint">انقر لعرض التفاصيل</span>
                            )}
                        </div>
                    </div>
                </div>

                <TaskDetails
                    task={test}
                    isOpen={showDetails}
                    onClose={handleCloseDetails}
                />
            </>
        );
    }

    return (
        <div className={`test-pill ${isFocused ? 'focused' : 'unfocused'} ${test.completed ? 'completed' : ''}`}>
            <div className="pill-content">
                {/* Icon */}
                <div className="test-icon">
                    💭
                </div>

                {/* Main Content */}
                <div className="test-info">
                    <h3 className="test-question">{test.question}</h3>

                    {isFocused && !test.completed && (
                        <div className="wellbeing-rating">
                            <p className="rating-prompt">كيف تشعر؟</p>
                            <div className="emoji-options">
                                {wellbeingEmojis.map((option) => (
                                    <button
                                        key={option.rating}
                                        className={`emoji-btn ${selectedRating === option.rating ? 'selected' : ''}`}
                                        onClick={() => handleRatingSelect(option.rating)}
                                        title={option.label}
                                    >
                                        <span className="emoji">{option.emoji}</span>
                                        <span className="emoji-label">{option.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {test.completed && test.rating && (
                        <div className="completed-rating">
                            <span className="selected-emoji">
                                {wellbeingEmojis.find(e => e.rating === test.rating)?.emoji}
                            </span>
                            <span className="rating-text">
                                {wellbeingEmojis.find(e => e.rating === test.rating)?.label}
                            </span>
                        </div>
                    )}
                </div>

                {/* Completion Indicator */}
                {test.completed && (
                    <div className="completion-indicator" onClick={handleViewDetails} title="انقر لعرض التفاصيل">
                        <span className="check-icon">✓</span>
                    </div>
                )}
            </div>

            <TaskDetails
                task={test}
                isOpen={showDetails}
                onClose={handleCloseDetails}
            />
        </div>
    );
};

export default TestPill;