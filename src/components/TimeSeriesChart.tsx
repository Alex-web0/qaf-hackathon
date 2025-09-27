import React, { useMemo } from 'react';
import type { ProductionMetric } from '../types/statistics';
import './TimeSeriesChart.css';

interface TimeSeriesChartProps {
    data: ProductionMetric[];
    width?: number;
    height?: number;
    showPoints?: boolean;
    showGrid?: boolean;
    animate?: boolean;
}

const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({
    data,
    width = 400,
    height = 250,
    showPoints = true,
    showGrid = true,
    animate = true
}) => {
    const chartData = useMemo(() => {
        if (!data || data.length === 0) return null;

        const maxProduction = Math.max(...data.map(d => d.production_count));
        const maxTasks = Math.max(...data.map(d => d.tasks_completed));
        const minProduction = Math.min(...data.map(d => d.production_count));
        const minTasks = Math.min(...data.map(d => d.tasks_completed));

        const padding = { top: 20, right: 40, bottom: 40, left: 40 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const xScale = (index: number) => (index / (data.length - 1)) * chartWidth;
        const yScale = (value: number, max: number, min: number) =>
            chartHeight - ((value - min) / (max - min)) * chartHeight;

        const productionPoints = data.map((d, i) => ({
            x: xScale(i),
            y: yScale(d.production_count, maxProduction, minProduction),
            value: d.production_count,
            date: d.date
        }));

        const tasksPoints = data.map((d, i) => ({
            x: xScale(i),
            y: yScale(d.tasks_completed, maxTasks, minTasks),
            value: d.tasks_completed,
            date: d.date
        }));

        const productionLine = productionPoints.map(p => `${p.x},${p.y}`).join(' ');
        const tasksLine = tasksPoints.map(p => `${p.x},${p.y}`).join(' ');

        // Generate grid lines
        const gridLines = [];
        for (let i = 0; i <= 5; i++) {
            const y = (i / 5) * chartHeight;
            gridLines.push(y);
        }

        return {
            productionPoints,
            tasksPoints,
            productionLine,
            tasksLine,
            gridLines,
            padding,
            chartWidth,
            chartHeight,
            maxProduction,
            maxTasks,
            minProduction,
            minTasks
        };
    }, [data, width, height]);

    if (!chartData) {
        return (
            <div className="timeseries-chart-empty">
                <p>لا توجد بيانات للعرض</p>
            </div>
        );
    }

    const formatValue = (value: number): string => {
        if (value >= 1000) {
            return (value / 1000).toFixed(1) + 'ك';
        }
        return value.toString();
    };

    return (
        <div className="timeseries-chart-container">
            <svg
                width={width}
                height={height}
                className="timeseries-chart"
                viewBox={`0 0 ${width} ${height}`}
            >
                <defs>
                    {/* Gradients */}
                    <linearGradient id="productionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="var(--neon-purple)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="var(--neon-purple)" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="tasksGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0.1" />
                    </linearGradient>

                    {/* Filter for glow effect */}
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <g transform={`translate(${chartData.padding.left}, ${chartData.padding.top})`}>
                    {/* Grid Lines */}
                    {showGrid && (
                        <g className="grid-lines">
                            {chartData.gridLines.map((y, i) => (
                                <line
                                    key={i}
                                    x1="0"
                                    y1={y}
                                    x2={chartData.chartWidth}
                                    y2={y}
                                    stroke="rgba(191, 90, 242, 0.1)"
                                    strokeWidth="1"
                                    strokeDasharray="2,2"
                                />
                            ))}
                            {/* Vertical grid lines */}
                            {data.map((_, i) => (
                                <line
                                    key={`v-${i}`}
                                    x1={(i / (data.length - 1)) * chartData.chartWidth}
                                    y1="0"
                                    x2={(i / (data.length - 1)) * chartData.chartWidth}
                                    y2={chartData.chartHeight}
                                    stroke="rgba(191, 90, 242, 0.05)"
                                    strokeWidth="1"
                                />
                            ))}
                        </g>
                    )}

                    {/* Area under production line */}
                    <polygon
                        points={`0,${chartData.chartHeight} ${chartData.productionLine} ${chartData.chartWidth},${chartData.chartHeight}`}
                        fill="url(#productionGradient)"
                        opacity="0.6"
                        className={animate ? 'animate-area' : ''}
                    />

                    {/* Area under tasks line */}
                    <polygon
                        points={`0,${chartData.chartHeight} ${chartData.tasksLine} ${chartData.chartWidth},${chartData.chartHeight}`}
                        fill="url(#tasksGradient)"
                        opacity="0.4"
                        className={animate ? 'animate-area' : ''}
                    />

                    {/* Production line */}
                    <polyline
                        points={chartData.productionLine}
                        fill="none"
                        stroke="var(--neon-purple)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#glow)"
                        className={animate ? 'animate-line production-line' : 'production-line'}
                    />

                    {/* Tasks line */}
                    <polyline
                        points={chartData.tasksLine}
                        fill="none"
                        stroke="var(--accent-purple)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#glow)"
                        className={animate ? 'animate-line tasks-line' : 'tasks-line'}
                    />

                    {/* Data points for production */}
                    {showPoints && chartData.productionPoints.map((point, i) => (
                        <circle
                            key={`prod-${i}`}
                            cx={point.x}
                            cy={point.y}
                            r="4"
                            fill="var(--neon-purple)"
                            stroke="white"
                            strokeWidth="2"
                            className={`data-point ${animate ? 'animate-point' : ''}`}
                            style={{ animationDelay: `${i * 0.1}s` }}
                        >
                            <title>{`الإنتاج: ${point.value} - ${point.date}`}</title>
                        </circle>
                    ))}

                    {/* Data points for tasks */}
                    {showPoints && chartData.tasksPoints.map((point, i) => (
                        <circle
                            key={`task-${i}`}
                            cx={point.x}
                            cy={point.y}
                            r="4"
                            fill="var(--accent-purple)"
                            stroke="white"
                            strokeWidth="2"
                            className={`data-point ${animate ? 'animate-point' : ''}`}
                            style={{ animationDelay: `${i * 0.1 + 0.3}s` }}
                        >
                            <title>{`المهام: ${point.value} - ${point.date}`}</title>
                        </circle>
                    ))}

                    {/* Y-axis labels */}
                    <g className="y-axis-labels">
                        {chartData.gridLines.map((y, i) => {
                            const productionValue = chartData.minProduction +
                                ((chartData.maxProduction - chartData.minProduction) * (5 - i) / 5);
                            return (
                                <text
                                    key={i}
                                    x="-10"
                                    y={y + 4}
                                    textAnchor="end"
                                    fill="var(--text-secondary)"
                                    fontSize="10"
                                    opacity="0.7"
                                >
                                    {formatValue(Math.round(productionValue))}
                                </text>
                            );
                        })}
                    </g>

                    {/* X-axis labels */}
                    <g className="x-axis-labels">
                        {data.map((d, i) => {
                            if (i % Math.ceil(data.length / 5) === 0 || i === data.length - 1) {
                                const x = (i / (data.length - 1)) * chartData.chartWidth;
                                const date = new Date(d.date);
                                const label = `${date.getMonth() + 1}/${date.getDate()}`;
                                return (
                                    <text
                                        key={i}
                                        x={x}
                                        y={chartData.chartHeight + 20}
                                        textAnchor="middle"
                                        fill="var(--text-secondary)"
                                        fontSize="10"
                                        opacity="0.7"
                                    >
                                        {label}
                                    </text>
                                );
                            }
                            return null;
                        })}
                    </g>
                </g>
            </svg>

            {/* Legend */}
            <div className="chart-legend">
                <div className="legend-item">
                    <div className="legend-color production"></div>
                    <span>الإنتاج</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color tasks"></div>
                    <span>المهام المكتملة</span>
                </div>
            </div>
        </div>
    );
};

export default TimeSeriesChart;