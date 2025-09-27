import React, { useState, useEffect } from 'react';
import { IconArrowRight, IconChartBar } from '@tabler/icons-react';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import KPIGrid from './KPIGrid';
import ChartCard from './ChartCard';
import TimeSeriesChart from './TimeSeriesChart';
import type {
    KPI,
    TimeRange,
    ComparisonPeriod,
    GlobalControls,
    StatisticsState,
    SocialMediaData,
    CategorySlice,
    ProductionMetric,
    ChartConfig
} from '../types/statistics';
import './StatisticsScreen.css';

interface StatisticsScreenProps {
    onBack: () => void;
}

const StatisticsScreen: React.FC<StatisticsScreenProps> = ({ onBack }) => {
    const feedback = useQuickFeedback();
    const [controls, setControls] = useState<GlobalControls>({
        dateRange: '30d',
        granularity: 'day',
        comparison: 'previous'
    });
    const [loading, setLoading] = useState(true);

    // Mock data state
    const [statisticsData, setStatisticsData] = useState<StatisticsState>({
        kpis: [],
        timeSeries: {},
        socialMedia: [],
        categories: [],
        scatterData: [],
        heatmapData: [],
        throughputData: [],
        productionData: [],
        loading: true
    });

    useEffect(() => {
        // Simulate data loading
        const loadData = async () => {
            setLoading(true);

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Generate mock data
            const mockKPIs: KPI[] = [
                {
                    key: 'tasks_done',
                    label: 'المهام المنجزة',
                    value: 1284,
                    deltaPct: 12,
                    deltaValue: 137,
                    icon: '✅',
                    trend: generateSparklineData(30, 800, 1400)
                },
                {
                    key: 'production_output',
                    label: 'الإنتاج',
                    value: 2300,
                    unit: 'وحدة',
                    deltaPct: 8,
                    deltaValue: 170,
                    icon: '🏭',
                    trend: generateSparklineData(30, 2000, 2500)
                },
                {
                    key: 'avg_cycle_time',
                    label: 'متوسط وقت الدورة',
                    value: 5.6,
                    unit: 'ساعة',
                    deltaPct: -14,
                    deltaValue: -0.9,
                    icon: '⏱️',
                    trend: generateSparklineData(30, 4.5, 7.2)
                },
                {
                    key: 'focus_sessions',
                    label: 'جلسات التركيز',
                    value: 92,
                    deltaPct: 3,
                    deltaValue: 3,
                    icon: '🎯',
                    trend: generateSparklineData(30, 80, 100)
                },
                {
                    key: 'social_reach',
                    label: 'الوصول الاجتماعي',
                    value: 210000,
                    unit: '',
                    deltaPct: 22,
                    deltaValue: 38000,
                    icon: '👥',
                    trend: generateSparklineData(30, 150000, 250000)
                },
                {
                    key: 'engagement_rate',
                    label: 'معدل التفاعل',
                    value: 4.7,
                    unit: '%',
                    deltaPct: 0.6,
                    deltaValue: 0.3,
                    icon: '💬',
                    trend: generateSparklineData(30, 3.8, 5.2)
                }
            ];

            // Mock social media data
            const mockSocialMedia: SocialMediaData[] = [
                { platform: 'instagram', posts: 45, reach: 85000, engagement: 4200, ctr: 3.2 },
                { platform: 'tiktok', posts: 28, reach: 120000, engagement: 8400, ctr: 5.1 },
                { platform: 'x', posts: 67, reach: 32000, engagement: 1800, ctr: 2.8 },
                { platform: 'facebook', posts: 23, reach: 18000, engagement: 950, ctr: 2.1 }
            ];

            // Mock category data
            const mockCategories: CategorySlice[] = [
                { name: 'مميزات', value: 45, percentage: 32, color: '#bf5af2' },
                { name: 'إصلاحات', value: 28, percentage: 20, color: '#a855f7' },
                { name: 'مهام إدارية', value: 35, percentage: 25, color: '#8b5cf6' },
                { name: 'عمليات', value: 32, percentage: 23, color: '#7c3aed' }
            ];

            // Mock production data for time series
            const mockProductionData: ProductionMetric[] = Array.from({ length: 30 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (29 - i));
                return {
                    date: date.toISOString().split('T')[0],
                    production_count: Math.floor(Math.random() * 500) + 1800 + (i * 15),
                    tasks_completed: Math.floor(Math.random() * 200) + 800 + (i * 8),
                    cycle_time_hours: Math.random() * 3 + 4,
                    quality_score: Math.random() * 20 + 80
                };
            });

            setStatisticsData({
                kpis: mockKPIs,
                timeSeries: {},
                socialMedia: mockSocialMedia,
                categories: mockCategories,
                scatterData: [],
                heatmapData: [],
                throughputData: [],
                productionData: mockProductionData,
                loading: false
            });

            setLoading(false);
        };

        loadData();
    }, [controls]);

    // Helper function to generate sparkline data
    const generateSparklineData = (points: number, min: number, max: number) => {
        return Array.from({ length: points }, (_, i) => ({
            t: new Date(Date.now() - (points - 1 - i) * 24 * 60 * 60 * 1000).toISOString(),
            v: Math.random() * (max - min) + min
        }));
    };

    const handleBackClick = () => {
        feedback.sound('click');
        onBack();
    };

    const handleTimeRangeChange = (range: TimeRange) => {
        feedback.sound('click');
        setControls(prev => ({ ...prev, dateRange: range }));
    };

    const handleComparisonChange = (comparison: ComparisonPeriod) => {
        feedback.sound('click');
        setControls(prev => ({ ...prev, comparison }));
    };



    if (loading) {
        return (
            <div className="statistics-screen">
                <div className="statistics-header">
                    <button className="back-button" onClick={handleBackClick} aria-label="العودة">
                        <IconArrowRight size={20} />
                    </button>
                    <h1 className="statistics-title">الإحصائيات</h1>
                </div>
                <div className="statistics-loading">
                    <div className="loading-spinner"></div>
                    <p>جاري تحميل الإحصائيات...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="statistics-screen">
            {/* Header */}
            <div className="statistics-header">
                <button className="back-button" onClick={handleBackClick} aria-label="العودة">
                    <IconArrowRight size={20} />
                </button>
                <h1 className="statistics-title">الإحصائيات</h1>
            </div>

            {/* Global Controls */}
            <div className="global-controls">
                <div className="control-group">
                    <span className="control-label">الفترة الزمنية</span>
                    <div className="time-range-buttons">
                        {(['7d', '30d', '90d'] as TimeRange[]).map(range => (
                            <button
                                key={range}
                                className={`range-btn ${controls.dateRange === range ? 'active' : ''}`}
                                onClick={() => handleTimeRangeChange(range)}
                            >
                                {range === '7d' ? '7 أيام' : range === '30d' ? '30 يوم' : '90 يوم'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="control-group">
                    <span className="control-label">المقارنة</span>
                    <div className="comparison-buttons">
                        {(['none', 'previous', 'yoy'] as ComparisonPeriod[]).map(comp => (
                            <button
                                key={comp}
                                className={`comparison-btn ${controls.comparison === comp ? 'active' : ''}`}
                                onClick={() => handleComparisonChange(comp)}
                            >
                                {comp === 'none' ? 'بدون' : comp === 'previous' ? 'الفترة السابقة' : 'نفس الفترة العام الماضي'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="statistics-content">
                {/* KPI Grid */}
                <section className="kpi-section">
                    <h2 className="section-title">المؤشرات الرئيسية</h2>
                    <KPIGrid kpis={statisticsData.kpis} loading={loading} />
                </section>

                {/* Charts Section */}
                <section className="charts-section">
                    <h2 className="section-title">التحليلات التفصيلية</h2>
                    <div className="charts-grid">
                        {/* Time Series Chart */}
                        <ChartCard
                            config={{
                                id: 'production-timeseries',
                                type: 'time-series-line',
                                title: 'الإنتاج والمهام عبر الزمن',
                                subtitle: 'تطور الإنتاج وإنجاز المهام خلال الفترة المحددة',
                                timeRange: controls.dateRange,
                                spanColumns: 2,
                                explanation: 'يوضح هذا المخطط اتجاه الإنتاج والمهام المكتملة عبر الزمن. الخط البنفسجي يمثل الإنتاج بينما الخط الفاتح يمثل المهام المكتملة.'
                            }}
                            onTimeRangeChange={handleTimeRangeChange}
                            onRefresh={() => window.location.reload()}
                            onExport={(format) => console.log('Export', format)}
                        >
                            <TimeSeriesChart
                                data={statisticsData.productionData}
                                height={300}
                                animate={true}
                                showGrid={true}
                                showPoints={true}
                            />
                        </ChartCard>

                        {/* Social Media Chart Placeholder */}
                        <ChartCard
                            config={{
                                id: 'social-media',
                                type: 'grouped-bar',
                                title: 'وسائل التواصل الاجتماعي',
                                subtitle: 'أداء المنصات المختلفة',
                                timeRange: controls.dateRange
                            }}
                        >
                            <div className="chart-placeholder">
                                <IconChartBar size={48} stroke={1.5} />
                                <p>مخطط أعمدة مجمعة</p>
                                <small>المنشورات، الوصول، التفاعل لكل منصة</small>
                            </div>
                        </ChartCard>

                        {/* Other chart placeholders */}
                        <ChartCard
                            config={{
                                id: 'throughput-composition',
                                type: 'stacked-area',
                                title: 'تركيب الإنتاجية',
                                subtitle: 'توزيع أنواع المهام والعمل المنجز',
                                spanColumns: 2
                            }}
                        >
                            <div className="chart-placeholder">
                                <IconChartBar size={48} stroke={1.5} />
                                <p>مخطط منطقة مكدسة</p>
                                <small>المميزات، الإصلاحات، المهام الإدارية، العمليات</small>
                            </div>
                        </ChartCard>

                        <ChartCard
                            config={{
                                id: 'effort-output',
                                type: 'scatter-bubble',
                                title: 'الجهد مقابل النتاج',
                                subtitle: 'العلاقة بين الساعات والمهام المنجزة'
                            }}
                        >
                            <div className="chart-placeholder">
                                <IconChartBar size={48} stroke={1.5} />
                                <p>مخطط نقطي</p>
                                <small>حجم النقاط يمثل الأولوية</small>
                            </div>
                        </ChartCard>

                        <ChartCard
                            config={{
                                id: 'activity-heatmap',
                                type: 'calendar-heatmap',
                                title: 'خريطة النشاط',
                                subtitle: 'كثافة النشاط اليومي'
                            }}
                        >
                            <div className="chart-placeholder">
                                <IconChartBar size={48} stroke={1.5} />
                                <p>خريطة حرارية تقويمية</p>
                                <small>شدة اللون تمثل مستوى النشاط</small>
                            </div>
                        </ChartCard>

                        <ChartCard
                            config={{
                                id: 'task-categories',
                                type: 'donut-chart',
                                title: 'تصنيف المهام',
                                subtitle: 'توزيع المهام حسب النوع والفريق'
                            }}
                        >
                            <div className="chart-placeholder">
                                <IconChartBar size={48} stroke={1.5} />
                                <p>مخطط دائري متدرج</p>
                                <small>المركز يعرض إجمالي المهام</small>
                            </div>
                        </ChartCard>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default StatisticsScreen;