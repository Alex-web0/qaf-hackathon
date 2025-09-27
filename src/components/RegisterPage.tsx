import React, { useState } from 'react';
import { IconEye, IconEyeOff, IconMail, IconLock, IconUser, IconCheck } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import type { RegisterRequest } from '../types/auth';
import './RegisterPage.css';

interface RegisterPageProps {
    onNavigateToLogin: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigateToLogin }) => {
    const { register, authState } = useAuth();
    const feedback = useQuickFeedback();
    const [formData, setFormData] = useState<RegisterRequest>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreeToTerms: false
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleInputChange = (field: keyof RegisterRequest, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'الاسم مطلوب';
        } else if (formData.name.trim().length < 2) {
            newErrors.name = 'الاسم يجب أن يكون حرفين على الأقل';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'البريد الإلكتروني مطلوب';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'البريد الإلكتروني غير صحيح';
        }

        if (!formData.password) {
            newErrors.password = 'كلمة المرور مطلوبة';
        } else if (formData.password.length < 8) {
            newErrors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'تأكيد كلمة المرور مطلوب';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'كلمات المرور غير متطابقة';
        }

        if (!formData.agreeToTerms) {
            newErrors.agreeToTerms = 'يجب الموافقة على الشروط والأحكام';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            await register(formData);
            // Trigger success feedback
            feedback.success();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'خطأ في إنشاء الحساب';
            setErrors({
                general: errorMessage
            });
            // Trigger error feedback
            feedback.error();
        }
    };

    const getPasswordStrength = (password: string): { score: number; text: string; color: string } => {
        if (!password) return { score: 0, text: '', color: '' };

        let score = 0;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (score <= 2) return { score, text: 'ضعيفة', color: 'var(--error-red)' };
        if (score === 3) return { score, text: 'متوسطة', color: 'var(--warning-yellow)' };
        if (score === 4) return { score, text: 'قوية', color: 'var(--success-green)' };
        return { score, text: 'قوية جداً', color: 'var(--success-green)' };
    };

    const passwordStrength = getPasswordStrength(formData.password);

    return (
        <div className="register-page">
            <div className="register-container">
                {/* Header */}
                <div className="register-header">
                    <h1 className="app-logo">نسقلي</h1>
                    <p className="register-title">إنشاء حساب جديد</p>
                    <p className="register-subtitle">
                        ابدأ رحلتك نحو الإنتاجية المُحسنة
                    </p>
                </div>

                {/* Register Form */}
                <form onSubmit={handleSubmit} className="register-form">
                    {errors.general && (
                        <div className="error-banner">
                            {errors.general}
                        </div>
                    )}

                    {/* Name Field */}
                    <div className="form-field">
                        <label htmlFor="name">الاسم الكامل</label>
                        <div className="input-wrapper">
                            <IconUser size={20} stroke={1.5} />
                            <input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                placeholder="الاسم الكامل"
                                className={errors.name ? 'error' : ''}
                                disabled={authState.isLoading}
                            />
                        </div>
                        {errors.name && (
                            <span className="field-error">{errors.name}</span>
                        )}
                    </div>

                    {/* Email Field */}
                    <div className="form-field">
                        <label htmlFor="email">البريد الإلكتروني</label>
                        <div className="input-wrapper">
                            <IconMail size={20} stroke={1.5} />
                            <input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleInputChange('email', e.target.value)}
                                placeholder="your@email.com"
                                className={errors.email ? 'error' : ''}
                                disabled={authState.isLoading}
                            />
                        </div>
                        {errors.email && (
                            <span className="field-error">{errors.email}</span>
                        )}
                    </div>

                    {/* Password Field */}
                    <div className="form-field">
                        <label htmlFor="password">كلمة المرور</label>
                        <div className="input-wrapper">
                            <IconLock size={20} stroke={1.5} />
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                value={formData.password}
                                onChange={(e) => handleInputChange('password', e.target.value)}
                                placeholder="كلمة المرور"
                                className={errors.password ? 'error' : ''}
                                disabled={authState.isLoading}
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            >
                                {showPassword ? <IconEyeOff size={20} stroke={1.5} /> : <IconEye size={20} stroke={1.5} />}
                            </button>
                        </div>
                        {formData.password && (
                            <div className="password-strength">
                                <div className="strength-indicator">
                                    <div
                                        className="strength-bar"
                                        style={{
                                            width: `${(passwordStrength.score / 5) * 100}%`,
                                            backgroundColor: passwordStrength.color
                                        }}
                                    />
                                </div>
                                <span style={{ color: passwordStrength.color }}>
                                    {passwordStrength.text}
                                </span>
                            </div>
                        )}
                        {errors.password && (
                            <span className="field-error">{errors.password}</span>
                        )}
                    </div>

                    {/* Confirm Password Field */}
                    <div className="form-field">
                        <label htmlFor="confirmPassword">تأكيد كلمة المرور</label>
                        <div className="input-wrapper">
                            <IconLock size={20} stroke={1.5} />
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={formData.confirmPassword}
                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                placeholder="تأكيد كلمة المرور"
                                className={errors.confirmPassword ? 'error' : ''}
                                disabled={authState.isLoading}
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            >
                                {showConfirmPassword ? <IconEyeOff size={20} stroke={1.5} /> : <IconEye size={20} stroke={1.5} />}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <span className="field-error">{errors.confirmPassword}</span>
                        )}
                    </div>

                    {/* Terms Agreement */}
                    <div className="checkbox-field">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={formData.agreeToTerms}
                                onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
                                disabled={authState.isLoading}
                            />
                            <div className="checkbox-custom">
                                {formData.agreeToTerms && <IconCheck size={14} stroke={2} />}
                            </div>
                            <span>
                                أوافق على{' '}
                                <button type="button" className="link-text">الشروط والأحكام</button>
                                {' '}و{' '}
                                <button type="button" className="link-text">سياسة الخصوصية</button>
                            </span>
                        </label>
                        {errors.agreeToTerms && (
                            <span className="field-error">{errors.agreeToTerms}</span>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="register-button"
                        disabled={authState.isLoading}
                    >
                        {authState.isLoading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب جديد'}
                    </button>
                </form>

                {/* Footer */}
                <div className="register-footer">
                    <p>
                        لديك حساب بالفعل؟{' '}
                        <button
                            type="button"
                            className="link-button"
                            onClick={onNavigateToLogin}
                        >
                            تسجيل الدخول
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;