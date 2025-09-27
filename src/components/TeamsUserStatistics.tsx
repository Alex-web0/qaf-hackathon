import React, { useMemo } from 'react';
import { IconTrendingUp, IconExternalLink, IconChartBar } from '@tabler/icons-react';
import type { KPI, ActivityHeatmapData, CategorySlice } from '../types/statistics';
import './TeamsUserStatistics.css';

interface TeamsUserStatisticsProps {
    onOpenFullStatistics: () => void;
}

const TeamsUserStatistics: React.FC<TeamsUserStatisticsProps> = ({ onOpenFullStatistics }) => {
    // Mock user statistics data
    const userKPIs: KPI[] = useMemo(() => [
        {
            key: 'user_tasks_done',
            label: 'مهامي المنجزة',
            value: 142,
            deltaPct: 8,
            deltaValue: 11,
            icon: '✅',
            trend: Array.from({ length: 7 }, (_, i) => ({
                t: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString(),
                v: Math.random() * 20 + 15 + i * 2
            }))
        },
        {
            key: 'user_avg_cycle_time',
            label: 'متوسط وقت الدورة',
            value: 4.2,
            unit: 'ساعة',
            deltaPct: -12,
            deltaValue: -0.6,
            icon: '⏱️',
            trend: Array.from({ length: 7 }, (_, i) => ({
                t: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString(),
                v: Math.random() * 2 + 3.5
            }))
        },
        {
            key: 'user_focus_sessions',
            label: 'جلسات التركيز',
            value: 28,
            deltaPct: 15,
            deltaValue: 4,
            icon: '🎯',
            trend: Array.from({ length: 7 }, (_, i) => ({
                t: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString(),
                v: Math.random() * 6 + 2
            }))
        }
    ], []);

    // Mock activity heatmap data (last 7 days)
    const heatmapData: ActivityHeatmapData[] = useMemo(() =>
        Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return {
                date: date.toISOString().split('T')[0],
                value: Math.random() * 100,
                tasks: Math.floor(Math.random() * 10) + 2,
                commits: Math.floor(Math.random() * 15) + 1,
                checkins: Math.floor(Math.random() * 5) + 1
            };
        }), []
    );

    // Mock category breakdown
    const categoryData: CategorySlice[] = useMemo(() => [
        { name: 'مميزات', value: 35, percentage: 42, color: '#bf5af2' },
        { name: 'إصلاحات', value: 18, percentage: 22, color: '#a855f7' },
        { name: 'مهام إدارية', value: 20, percentage: 24, color: '#8b5cf6' },
        { name: 'عمليات', value: 10, percentage: 12, color: '#7c3aed' }
    ], []);

    const formatNumber = (value: number, unit?: string): string => {
        let formatted: string;

        if (value >= 1000) {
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
            const x = (index / (trend.length - 1)) * 60;
            const y = valueRange === 0 ? 10 : 20 - ((point.v - minValue) / valueRange) * 15;
            return `${x},${y}`;
        }).join(' ');

        return (
            <svg width="60" height="20" viewBox="0 0 60 20" className="mini-sparkline">
                <polyline
                    points={points}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        );
    };

    const renderMiniHeatmap = () => {
        const maxValue = Math.max(...heatmapData.map(d => d.value));

        return (
            <div className="mini-heatmap">
                {heatmapData.map((day) => {
                    const intensity = day.value / maxValue;
                    const dayName = ['س', 'ج', 'خ', 'ج', 'ث', 'ث', 'س'][new Date(day.date).getDay()];

                    return (
                        <div key={day.date} className="heatmap-day" title={`${dayName}: ${day.tasks} مهام`}>
                            <div className="day-label">{dayName}</div>
                            <div
                                className="day-cell"
                                style={{
                                    backgroundColor: `rgba(191, 90, 242, ${Math.max(0.1, intensity)})`,
                                    border: `1px solid rgba(191, 90, 242, ${Math.max(0.2, intensity + 0.2)})`
                                }}
                            />
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderMiniDonut = () => {
        const total = categoryData.reduce((sum, cat) => sum + cat.value, 0);
        let currentAngle = 0;

        const paths = categoryData.map(category => {
            const angle = (category.value / total) * 360;
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            currentAngle += angle;

            const startAngleRad = (startAngle - 90) * (Math.PI / 180);
            const endAngleRad = (endAngle - 90) * (Math.PI / 180);

            const largeArcFlag = angle > 180 ? 1 : 0;

            const x1 = 25 + 20 * Math.cos(startAngleRad);
            const y1 = 25 + 20 * Math.sin(startAngleRad);
            const x2 = 25 + 20 * Math.cos(endAngleRad);
            const y2 = 25 + 20 * Math.sin(endAngleRad);

            const x3 = 25 + 12 * Math.cos(endAngleRad);
            const y3 = 25 + 12 * Math.sin(endAngleRad);
            const x4 = 25 + 12 * Math.cos(startAngleRad);
            const y4 = 25 + 12 * Math.sin(startAngleRad);

            return (
                <path
                    key={category.name}
                    d={`M ${x1} ${y1} A 20 20 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A 12 12 0 ${largeArcFlag} 0 ${x4} ${y4} Z`}
                    fill={category.color}
                    opacity="0.8"
                />
            );
        });

        return (
            <div className="mini-donut">
                <svg width="50" height="50" viewBox="0 0 50 50">
                    {paths}
                    <text x="25" y="25" textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="var(--text-primary)" fontWeight="600">
                        83
                    </text>
                </svg>
            </div>
        );
    };

    return (
        <div className="teams-user-statistics">
            <div className="statistics-header">
                <h4>إحصائياتي</h4>
                <button
                    className="full-statistics-link"
                    onClick={onOpenFullStatistics}
                    title="فتح الإحصائيات الكاملة"
                >
                    <IconExternalLink size={16} />
                    عرض التفاصيل
                </button>
            </div>

            {/* Mini KPI Cards */}
            <div className="mini-kpi-grid">
                {userKPIs.map(kpi => (
                    <div key={kpi.key} className="mini-kpi-card">
                        <div className="mini-kpi-header">
                            <span className="mini-kpi-icon">{kpi.icon}</span>
                            <span className="mini-kpi-label">{kpi.label}</span>
                        </div>
                        <div className="mini-kpi-value">
                            {formatNumber(kpi.value, kpi.unit)}
                        </div>
                        <div className="mini-kpi-footer">
                            {kpi.deltaPct !== undefined && (
                                <div className="mini-kpi-delta" style={{ color: getDeltaColor(kpi.deltaPct) }}>
                                    <span className="delta-icon">{getDeltaIcon(kpi.deltaPct)}</span>
                                    <span>{Math.abs(kpi.deltaPct)}%</span>
                                </div>
                            )}
                            {kpi.trend && (
                                <div className="mini-sparkline-container">
                                    {renderSparkline(kpi.trend)}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Best 3 Charts */}
            <div className="mini-charts-section">
                <h5>نظرة سريعة</h5>

                <div className="mini-charts-grid">
                    {/* Activity Heatmap */}
                    <div className="mini-chart-card">
                        <div className="mini-chart-header">
                            <h6>النشاط الأسبوعي</h6>
                            <IconTrendingUp size={14} />
                        </div>
                        <div className="mini-chart-content">
                            {renderMiniHeatmap()}
                        </div>
                    </div>

                    {/* Task Categories */}
                    <div className="mini-chart-card">
                        <div className="mini-chart-header">
                            <h6>تصنيف المهام</h6>
                            <IconChartBar size={14} />
                        </div>
                        <div className="mini-chart-content">
                            {renderMiniDonut()}
                            <div className="category-legend">
                                {categoryData.slice(0, 2).map(cat => (
                                    <div key={cat.name} className="legend-item">
                                        <div className="legend-dot" style={{ backgroundColor: cat.color }}></div>
                                        <span>{cat.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Performance Trend */}
                    <div className="mini-chart-card">
                        <div className="mini-chart-header">
                            <h6>اتجاه الأداء</h6>
                            <IconTrendingUp size={14} />
                        </div>
                        <div className="mini-chart-content">
                            <div className="performance-indicator">
                                <div className="performance-circle">
                                    <span>+8%</span>
                                </div>
                                <p>تحسن في الأداء هذا الأسبوع</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeamsUserStatistics;