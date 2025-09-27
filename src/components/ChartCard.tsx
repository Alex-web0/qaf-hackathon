import React, { useState, useRef } from 'react';
import {
    IconDownload,
    IconMaximize,
    IconMinimize,
    IconRefresh,
    IconHelp,
    IconChevronDown
} from '@tabler/icons-react';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import type { ChartConfig, TimeRange, ExportFormat } from '../types/statistics';
import './ChartCard.css';

interface ChartCardProps {
    config: ChartConfig;
    children: React.ReactNode;
    loading?: boolean;
    error?: string;
    onTimeRangeChange?: (range: TimeRange) => void;
    onRefresh?: () => void;
    onExport?: (format: ExportFormat) => void;
    onToggleFullscreen?: () => void;
    className?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
    config,
    children,
    loading = false,
    error,
    onTimeRangeChange,
    onRefresh,
    onExport,
    onToggleFullscreen,
    className = ''
}) => {
    const feedback = useQuickFeedback();
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [showTimeRangeMenu, setShowTimeRangeMenu] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    const timeRangeOptions: { value: TimeRange; label: string }[] = [
        { value: '7d', label: '7 أيام' },
        { value: '30d', label: '30 يوم' },
        { value: '90d', label: '90 يوم' },
        { value: 'custom', label: 'فترة مخصصة' }
    ];

    const exportOptions: { value: ExportFormat; label: string; icon: string }[] = [
        { value: 'png', label: 'صورة PNG', icon: '🖼️' },
        { value: 'csv', label: 'بيانات CSV', icon: '📊' },
        { value: 'pdf', label: 'ملف PDF', icon: '📄' },
        { value: 'json', label: 'بيانات JSON', icon: '📋' }
    ];

    const handleTimeRangeClick = (range: TimeRange) => {
        feedback.sound('click');
        onTimeRangeChange?.(range);
        setShowTimeRangeMenu(false);
    };

    const handleExportClick = (format: ExportFormat) => {
        feedback.sound('click');
        onExport?.(format);
        setShowExportMenu(false);
    };

    const handleRefreshClick = () => {
        feedback.sound('click');
        onRefresh?.();
    };

    const handleFullscreenToggle = () => {
        feedback.sound('click');
        setIsFullscreen(!isFullscreen);
        onToggleFullscreen?.();
    };

    const handleExplanationToggle = () => {
        feedback.sound('click');
        setShowExplanation(!showExplanation);
    };

    const getSpanClass = () => {
        if (config.spanColumns === 2) return 'span-2';
        if (config.spanColumns === 3) return 'span-3';
        return '';
    };

    return (
        <div
            ref={cardRef}
            className={`chart-card ${getSpanClass()} ${isFullscreen ? 'fullscreen' : ''} ${className}`}
            style={{
                minHeight: config.height ? `${config.height}px` : '300px',
                animationDelay: `${Math.random() * 0.5}s`
            }}
        >
            {/* Header */}
            <div className="chart-header">
                <div className="chart-title-section">
                    <h3 className="chart-title">{config.title}</h3>
                    {config.subtitle && (
                        <p className="chart-subtitle">{config.subtitle}</p>
                    )}
                </div>

                <div className="chart-controls">
                    {/* Time Range Selector */}
                    {onTimeRangeChange && (
                        <div className="control-dropdown">
                            <button
                                className="control-button"
                                onClick={() => setShowTimeRangeMenu(!showTimeRangeMenu)}
                                aria-label="اختيار الفترة الزمنية"
                            >
                                <span>{timeRangeOptions.find(opt => opt.value === config.timeRange)?.label || '30 يوم'}</span>
                                <IconChevronDown size={16} />
                            </button>
                            {showTimeRangeMenu && (
                                <>
                                    <div className="dropdown-overlay" onClick={() => setShowTimeRangeMenu(false)} />
                                    <div className="dropdown-menu">
                                        {timeRangeOptions.map(option => (
                                            <button
                                                key={option.value}
                                                className={`dropdown-item ${config.timeRange === option.value ? 'active' : ''}`}
                                                onClick={() => handleTimeRangeClick(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* Refresh Button */}
                    {onRefresh && (
                        <button
                            className="control-button icon-only"
                            onClick={handleRefreshClick}
                            aria-label="تحديث البيانات"
                            disabled={loading}
                        >
                            <IconRefresh size={16} className={loading ? 'spinning' : ''} />
                        </button>
                    )}

                    {/* Export Menu */}
                    {onExport && (
                        <div className="control-dropdown">
                            <button
                                className="control-button icon-only"
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                aria-label="تصدير المخطط"
                            >
                                <IconDownload size={16} />
                            </button>
                            {showExportMenu && (
                                <>
                                    <div className="dropdown-overlay" onClick={() => setShowExportMenu(false)} />
                                    <div className="dropdown-menu">
                                        {exportOptions.map(option => (
                                            <button
                                                key={option.value}
                                                className="dropdown-item"
                                                onClick={() => handleExportClick(option.value)}
                                            >
                                                <span className="dropdown-icon">{option.icon}</span>
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* Fullscreen Toggle */}
                    {onToggleFullscreen && (
                        <button
                            className="control-button icon-only"
                            onClick={handleFullscreenToggle}
                            aria-label={isFullscreen ? 'إغلاق الشاشة الكاملة' : 'عرض في الشاشة الكاملة'}
                        >
                            {isFullscreen ? <IconMinimize size={16} /> : <IconMaximize size={16} />}
                        </button>
                    )}

                    {/* Help/Explanation Button */}
                    {config.explanation && (
                        <button
                            className="control-button icon-only"
                            onClick={handleExplanationToggle}
                            aria-label="عرض الشرح"
                        >
                            <IconHelp size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Error State */}
            {error && (
                <div className="chart-error">
                    <div className="error-icon">⚠️</div>
                    <div className="error-message">
                        <h4>خطأ في تحميل البيانات</h4>
                        <p>{error}</p>
                        {onRefresh && (
                            <button className="retry-button" onClick={handleRefreshClick}>
                                المحاولة مرة أخرى
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Loading State */}
            {loading && !error && (
                <div className="chart-loading">
                    <div className="loading-spinner"></div>
                    <p>جاري تحميل البيانات...</p>
                </div>
            )}

            {/* Chart Content */}
            {!loading && !error && (
                <div className="chart-content">
                    {children}
                </div>
            )}

            {/* Explanation Section */}
            {showExplanation && config.explanation && (
                <div className="chart-explanation">
                    <div className="explanation-header">
                        <h4>ماذا أرى في هذا المخطط؟</h4>
                        <button
                            className="explanation-close"
                            onClick={() => setShowExplanation(false)}
                            aria-label="إغلاق الشرح"
                        >
                            ×
                        </button>
                    </div>
                    <div className="explanation-content">
                        <p>{config.explanation}</p>
                    </div>
                </div>
            )}

            {/* Resize Handle for Fullscreen */}
            {isFullscreen && (
                <div className="fullscreen-handle">
                    <div className="handle-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChartCard;