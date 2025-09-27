import React, { useState } from 'react';
import {
    IconArrowRight,
    IconCheck,
    IconCrown,
    IconCalendar,
    IconCreditCard,
    IconGift,
    IconSparkles,
    IconUsers,
    IconCloud,
    IconShield
} from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../types/auth';
import './SubscriptionsScreen.css';

interface SubscriptionsScreenProps {
    onBack: () => void;
}

const SubscriptionsScreen: React.FC<SubscriptionsScreenProps> = ({ onBack }) => {
    const { authState } = useAuth();
    const [isProcessing, setIsProcessing] = useState(false);

    const user = authState.user;
    const subscription = user?.subscription;
    const isOnTrial = subscription?.status === 'free_trial';
    const isActive = subscription?.status === 'active';

    // Calculate trial days remaining
    const trialDaysRemaining = subscription?.trialEndsAt
        ? Math.max(0, Math.ceil((subscription.trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : 0;

    const premiumFeatures = [
        {
            icon: <IconUsers size={20} />,
            title: 'إدارة الفرق المتقدمة',
            description: 'إنشاء فرق متعددة وإدارة الأعضاء'
        },
        {
            icon: <IconCloud size={20} />,
            title: 'التزامن السحابي',
            description: 'مزامنة البيانات عبر جميع الأجهزة'
        },
        {
            icon: <IconSparkles size={20} />,
            title: 'ذكاء اصطناعي متقدم',
            description: 'تحليل أعمق للمهام واقتراحات ذكية'
        },
        {
            icon: <IconShield size={20} />,
            title: 'النسخ الاحتياطي',
            description: 'حفظ تلقائي وحماية للبيانات'
        }
    ];

    const handleUpgrade = async () => {
        setIsProcessing(true);
        try {
            // In a real app, this would initiate payment flow
            // For demo, just simulate processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            console.log('Initiating upgrade to premium...');
            alert('سيتم تحويلك لصفحة الدفع قريباً');
        } catch (error) {
            console.error('Upgrade failed:', error);
            alert('حدث خطأ، يرجى المحاولة مرة أخرى');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCancelSubscription = async () => {
        const confirmed = window.confirm('هل أنت متأكد من إلغاء الاشتراك؟ ستفقد جميع المزايا المتقدمة.');
        if (!confirmed) return;

        setIsProcessing(true);
        try {
            // In a real app, this would call cancel API
            await new Promise(resolve => setTimeout(resolve, 1500));

            console.log('Subscription canceled');
            alert('تم إلغاء الاشتراك بنجاح. ستستمر المزايا حتى نهاية الفترة المدفوعة.');
        } catch (error) {
            console.error('Cancel failed:', error);
            alert('حدث خطأ، يرجى المحاولة مرة أخرى');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="subscriptions-screen">
            <div className="subscriptions-header">
                <button
                    className="back-button"
                    onClick={onBack}
                    aria-label="العودة"
                >
                    <IconArrowRight size={20} />
                </button>
                <h1 className="subscriptions-title">الاشتراكات</h1>
            </div>

            <div className="subscriptions-content">
                {/* Current Status */}
                <section className="current-status">
                    <div className="status-card">
                        <div className="status-header">
                            <div className="status-icon">
                                {isOnTrial ? <IconGift size={24} /> : isActive ? <IconCrown size={24} /> : <IconCalendar size={24} />}
                            </div>
                            <div className="status-info">
                                <h2 className="status-title">
                                    {isOnTrial ? 'النسخة التجريبية' : isActive ? 'النسخة المتقدمة' : 'النسخة المجانية'}
                                </h2>
                                <p className="status-description">
                                    {isOnTrial
                                        ? `${trialDaysRemaining} يوم متبقي من التجربة المجانية`
                                        : isActive
                                            ? `تجديد في ${subscription?.renewsAt?.toLocaleDateString('ar-SA')}`
                                            : 'وصول محدود للمزايا'
                                    }
                                </p>
                            </div>
                        </div>

                        {isActive && (
                            <div className="status-meta">
                                <div className="billing-info">
                                    <IconCreditCard size={16} />
                                    <span>{formatCurrency(subscription?.amount || 8000, subscription?.currency || 'IQD')} شهرياً</span>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Premium Plan */}
                {!isActive && (
                    <section className="premium-plan">
                        <div className="plan-card featured">
                            <div className="plan-header">
                                <div className="plan-title-wrapper">
                                    <h3 className="plan-title">النسخة المتقدمة</h3>
                                    <div className="plan-badge">
                                        <IconCrown size={16} />
                                        <span>الأكثر شيوعاً</span>
                                    </div>
                                </div>
                                <div className="plan-price">
                                    <span className="price-amount">8,000</span>
                                    <span className="price-currency">د.ع</span>
                                    <span className="price-period">/ شهرياً</span>
                                </div>
                                {isOnTrial && (
                                    <p className="trial-info">
                                        تجربة مجانية لمدة 14 يوم
                                    </p>
                                )}
                            </div>

                            <div className="plan-features">
                                <h4 className="features-title">جميع المزايا المتقدمة:</h4>
                                <ul className="features-list">
                                    {premiumFeatures.map((feature, index) => (
                                        <li key={index} className="feature-item">
                                            <div className="feature-icon">
                                                {feature.icon}
                                            </div>
                                            <div className="feature-content">
                                                <span className="feature-title">{feature.title}</span>
                                                <span className="feature-description">{feature.description}</span>
                                            </div>
                                            <div className="feature-check">
                                                <IconCheck size={16} />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="plan-actions">
                                <button
                                    className="upgrade-button"
                                    onClick={handleUpgrade}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? (
                                        <span className="processing-text">جاري المعالجة...</span>
                                    ) : (
                                        <>
                                            <IconSparkles size={20} />
                                            <span>{isOnTrial ? 'متابعة الاشتراك' : 'البدء بالتجربة المجانية'}</span>
                                        </>
                                    )}
                                </button>

                                {!isOnTrial && (
                                    <p className="upgrade-note">
                                        تجربة مجانية لمدة 14 يوم، بدون التزام
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>
                )}

                {/* Cancel Option for Active Subscribers */}
                {isActive && (
                    <section className="cancel-section">
                        <div className="cancel-card">
                            <h3 className="cancel-title">إلغاء الاشتراك</h3>
                            <p className="cancel-description">
                                يمكنك إلغاء الاشتراك في أي وقت. ستحتفظ بالمزايا المتقدمة حتى نهاية الفترة المدفوعة.
                            </p>
                            <button
                                className="cancel-button"
                                onClick={handleCancelSubscription}
                                disabled={isProcessing}
                            >
                                {isProcessing ? 'جاري المعالجة...' : 'إلغاء الاشتراك'}
                            </button>
                        </div>
                    </section>
                )}

                {/* FAQ */}
                <section className="faq-section">
                    <h3 className="faq-title">أسئلة شائعة</h3>
                    <div className="faq-list">
                        <div className="faq-item">
                            <h4 className="faq-question">هل يمكنني إلغاء الاشتراك في أي وقت؟</h4>
                            <p className="faq-answer">
                                نعم، يمكنك إلغاء الاشتراك في أي وقت بدون رسوم إضافية. ستحتفظ بالمزايا حتى نهاية الفترة المدفوعة.
                            </p>
                        </div>
                        <div className="faq-item">
                            <h4 className="faq-question">ما هي مدة التجربة المجانية؟</h4>
                            <p className="faq-answer">
                                التجربة المجانية لمدة 14 يوم تتيح لك الوصول لجميع المزايا المتقدمة بدون أي التزام.
                            </p>
                        </div>
                        <div className="faq-item">
                            <h4 className="faq-question">هل بياناتي آمنة؟</h4>
                            <p className="faq-answer">
                                نعم، نستخدم أحدث معايير الأمان لحماية بياناتك مع تشفير شامل ونسخ احتياطية منتظمة.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default SubscriptionsScreen;