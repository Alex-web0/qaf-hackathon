// Statistics Type Definitions

export type DateRange = {
    from: string;
    to: string;
    granularity: 'hour' | 'day' | 'week';
};

export type SeriesPoint = {
    t: string; // timestamp
    v: number; // value
};

export type TimeSeries = {
    key: string;
    label: string;
    color?: string;
    points: SeriesPoint[];
};

export type KPI = {
    key: string;
    label: string;
    value: number;
    unit?: string;
    deltaPct?: number; // percentage change vs previous period
    deltaValue?: number; // absolute change vs previous period
    trend?: SeriesPoint[]; // sparkline data
    icon?: string;
    description?: string;
};

export type SocialMediaData = {
    platform: 'instagram' | 'tiktok' | 'x' | 'facebook' | 'linkedin' | 'youtube';
    posts: number;
    reach: number;
    engagement: number;
    ctr?: number; // click-through rate
    followers?: number;
};

export type CategorySlice = {
    name: string;
    value: number;
    percentage?: number;
    color?: string;
    children?: CategorySlice[];
};

export type ScatterPoint = {
    id: string;
    assigneeId?: string;
    assigneeName?: string;
    team?: string;
    hours_spent: number;
    tasks_completed: number;
    priority?: 'low' | 'medium' | 'high';
    impact_score?: number;
    date?: string;
};

export type ActivityHeatmapData = {
    date: string; // YYYY-MM-DD format
    value: number; // activity intensity (0-100)
    tasks?: number;
    commits?: number;
    checkins?: number;
};

export type ThroughputData = {
    date: string;
    feature: number;
    bugfix: number;
    chore: number;
    ops: number;
    total?: number;
};

export type ProductionMetric = {
    date: string;
    production_count: number;
    tasks_completed: number;
    cycle_time_hours?: number;
    quality_score?: number;
};

// Chart configuration types
export type ChartType =
    | 'time-series-line'
    | 'grouped-bar'
    | 'stacked-area'
    | 'scatter-bubble'
    | 'calendar-heatmap'
    | 'donut-chart';

export type TimeRange = '7d' | '30d' | '90d' | 'custom';
export type ComparisonPeriod = 'none' | 'previous' | 'yoy';

export type ChartConfig = {
    id: string;
    type: ChartType;
    title: string;
    subtitle?: string;
    explanation?: string;
    timeRange?: TimeRange;
    customRange?: DateRange;
    comparison?: ComparisonPeriod;
    interactive?: boolean;
    exportable?: boolean;
    height?: number;
    spanColumns?: number; // for responsive grid
};

export type GlobalControls = {
    dateRange: TimeRange;
    customRange?: DateRange;
    granularity: 'hour' | 'day' | 'week';
    comparison: ComparisonPeriod;
};

// Data aggregation types
export type MetricAggregation = 'sum' | 'avg' | 'min' | 'max' | 'count';

export type AggregatedMetric = {
    period: string;
    value: number;
    aggregation: MetricAggregation;
    breakdown?: Record<string, number>;
};

// Statistics state management
export type StatisticsState = {
    kpis: KPI[];
    timeSeries: Record<string, TimeSeries[]>;
    socialMedia: SocialMediaData[];
    categories: CategorySlice[];
    scatterData: ScatterPoint[];
    heatmapData: ActivityHeatmapData[];
    throughputData: ThroughputData[];
    productionData: ProductionMetric[];
    loading: boolean;
    error?: string;
    lastUpdated?: Date;
};

// Chart interaction types
export type ChartInteraction = {
    type: 'hover' | 'click' | 'zoom' | 'brush' | 'legend-toggle';
    chartId: string;
    data?: any;
    timestamp: Date;
};

export type TooltipData = {
    title: string;
    items: Array<{
        label: string;
        value: string | number;
        color?: string;
        trend?: 'up' | 'down' | 'neutral';
    }>;
    explanation?: string;
};

// Export types
export type ExportFormat = 'csv' | 'png' | 'pdf' | 'json';

export type ExportOptions = {
    format: ExportFormat;
    filename?: string;
    includeHeader?: boolean;
    dateRange?: DateRange;
    chartConfig?: ChartConfig;
};

// Mini chart variants for Teams section
export type MiniChartVariant = 'sparkline' | 'mini-heatmap' | 'mini-donut' | 'kpi-card';

export type TeamsUserStatistics = {
    userId: string;
    userName: string;
    kpis: KPI[];
    charts: Array<{
        type: MiniChartVariant;
        config: Partial<ChartConfig>;
        data: any;
    }>;
    lastActive: Date;
};

// Animation and transition types
export type AnimationConfig = {
    duration: number;
    easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
    delay?: number;
    stagger?: number; // for staggered animations
};

export type ChartTheme = {
    colors: {
        primary: string[];
        secondary: string[];
        accent: string[];
        background: string;
        text: string;
        grid: string;
        axis: string;
    };
    fonts: {
        title: string;
        body: string;
        mono: string;
    };
    spacing: {
        padding: number;
        margin: number;
        gap: number;
    };
};

// Performance optimization types
export type DataSamplingConfig = {
    maxPoints: number;
    algorithm: 'uniform' | 'smart' | 'adaptive';
    priority: 'recent' | 'peaks' | 'uniform';
};

export type CacheConfig = {
    ttl: number; // time to live in ms
    maxSize: number;
    strategy: 'lru' | 'fifo' | 'manual';
};