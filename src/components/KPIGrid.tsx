import React, { useState } from 'react';
import type { KPI } from '../types/statistics';
import './KPIGrid.css';

interface KPIGridProps {
    kpis: KPI[];
    loading?: boolean;
}

const KPIGrid: React.FC<KPIGridProps> = ({ kpis, loading = false }) => {
    const [hoveredKPI, setHoveredKPI] = useState<string | null>(null);

    const formatNumber = (value: number, unit?: string): string => {
        let formatted: string;

        if (value >= 1000000) {
            formatted = (value / 1000000).toFixed(1) + 'م';
        } else if (value >= 1000) {
            formatted = (value / 1000).toFixed(1) + 'ك';
        } else {
            formatted = value.toFixed(value % 1 === 0 ? 0 : 1);
        }

        return unit ? `${formatted} ${unit}` : formatted;
    };

    const getDeltaColor = (deltaPct?: number): string => {
        if (!deltaPct) return 'var(--text-secondary)';
        return deltaPct > 0 ? 'var(--success-green)' : 'var(--error-red)';
    };

    const getDeltaIcon = (deltaPct?: number): string => {
        if (!deltaPct) return '';
        return deltaPct > 0 ? '▲' : '▼';
    };

    const renderSparkline = (trend: { t: string; v: number }[]) => {
        if (!trend || trend.length === 0) return null;

        const maxValue = Math.max(...trend.map(p => p.v));
        const minValue = Math.min(...trend.map(p => p.v));
        const valueRange = maxValue - minValue;

        const points = trend.map((point, index) => {
            const x = (index / (trend.length - 1)) * 100;
            const y = valueRange === 0 ? 15 : 30 - ((point.v - minValue) / valueRange) * 25;
            return `${x},${y}`;
        }).join(' ');

        return (
            <div className="kpi-sparkline-container">
                <svg
                    width="100%"
                    height="35"
                    viewBox="0 0 100 35"
                    className="kpi-sparkline-svg"
                >
                    {/* Grid lines */}
                    <defs>
                        <pattern id="grid" width="20" height="10" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 10" fill="none" stroke="rgba(191, 90, 242, 0.1)" strokeWidth="0.5" />
                        </pattern>
                    </defs>
                    <rect width="100" height="35" fill="url(#grid)" />

                    {/* Area under curve */}
                    <polygon
                        points={`0,30 ${points} 100,30`}
                        fill="url(#sparklineGradient)"
                        opacity="0.3"
                    />

                    {/* Main line */}
                    <polyline
                        points={points}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Data points */}
                    {trend.map((_, index) => {
                        const x = (index / (trend.length - 1)) * 100;
                        const y = valueRange === 0 ? 15 : 30 - ((trend[index].v - minValue) / valueRange) * 25;
                        return (
                            <circle
                                key={index}
                                cx={x}
                                cy={y}
                                r="1.5"
                                fill="currentColor"
                                opacity="0.8"
                            />
                        );
                    })}

                    {/* Gradient definitions */}
                    <defs>
                        <linearGradient id="sparklineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0.1" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="kpi-grid">
                {Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="kpi-card loading">
                        <div className="kpi-skeleton">
                            <div className="skeleton-header"></div>
                            <div className="skeleton-value"></div>
                            <div className="skeleton-delta"></div>
                            <div className="skeleton-sparkline"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="kpi-grid">
            {kpis.map((kpi, index) => (
                <div
                    key={kpi.key}
                    className={`kpi-card ${hoveredKPI === kpi.key ? 'hovered' : ''}`}
                    onMouseEnter={() => setHoveredKPI(kpi.key)}
                    onMouseLeave={() => setHoveredKPI(null)}
                    style={{
                        animationDelay: `${index * 0.1}s`,
                        '--kpi-color': getDeltaColor(kpi.deltaPct)
                    } as React.CSSProperties}
                >
                    {/* Top accent line */}
                    <div className="kpi-accent-line"></div>

                    {/* Header */}
                    <div className="kpi-header">
                        <div className="kpi-icon-wrapper">
                            <span className="kpi-icon">{kpi.icon}</span>
                        </div>
                        <div className="kpi-meta">
                            <span className="kpi-label">{kpi.label}</span>
                            {kpi.description && (
                                <span className="kpi-description">{kpi.description}</span>
                            )}
                        </div>
                    </div>

                    {/* Main Value */}
                    <div className="kpi-main">
                        <div className="kpi-value">
                            {formatNumber(kpi.value, kpi.unit)}
                        </div>

                        {/* Delta */}
                        {kpi.deltaPct !== undefined && (
                            <div
                                className="kpi-delta"
                                style={{ color: getDeltaColor(kpi.deltaPct) }}
                            >
                                <span className="delta-icon">{getDeltaIcon(kpi.deltaPct)}</span>
                                <span className="delta-text">
                                    {Math.abs(kpi.deltaPct)}%
                                    {kpi.deltaValue && (
                                        <span className="delta-absolute">
                                            {' '}({kpi.deltaValue > 0 ? '+' : ''}{formatNumber(kpi.deltaValue, kpi.unit)})
                                        </span>
                                    )}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Sparkline */}
                    {kpi.trend && (
                        <div className="kpi-trend">
                            {renderSparkline(kpi.trend)}
                            <div className="trend-period">
                                آخر {kpi.trend.length} نقطة
                            </div>
                        </div>
                    )}

                    {/* Hover Details */}
                    {hoveredKPI === kpi.key && kpi.trend && (
                        <div className="kpi-hover-details">
                            <div className="detail-row">
                                <span>الحد الأقصى:</span>
                                <span>{formatNumber(Math.max(...kpi.trend.map(p => p.v)), kpi.unit)}</span>
                            </div>
                            <div className="detail-row">
                                <span>الحد الأدنى:</span>
                                <span>{formatNumber(Math.min(...kpi.trend.map(p => p.v)), kpi.unit)}</span>
                            </div>
                            <div className="detail-row">
                                <span>المتوسط:</span>
                                <span>{formatNumber(kpi.trend.reduce((sum, p) => sum + p.v, 0) / kpi.trend.length, kpi.unit)}</span>
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default KPIGrid;