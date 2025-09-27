import React, { useState } from 'react';
import { IconEye, IconEyeOff, IconMail, IconLock } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import type { LoginRequest } from '../types/auth';
import './LoginPage.css';

interface LoginPageProps {
    onNavigateToRegister: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToRegister }) => {
    const { login, authState } = useAuth();
    const feedback = useQuickFeedback();
    const [formData, setFormData] = useState<LoginRequest>({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleInputChange = (field: keyof LoginRequest, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.email.trim()) {
            newErrors.email = 'البريد الإلكتروني مطلوب';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'البريد الإلكتروني غير صحيح';
        }

        if (!formData.password) {
            newErrors.password = 'كلمة المرور مطلوبة';
        } else if (formData.password.length < 6) {
            newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            await login(formData);
            // Trigger success feedback
            feedback.loginSuccess();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'خطأ في تسجيل الدخول';
            setErrors({
                general: errorMessage
            });
            // Trigger error feedback
            feedback.loginError(errorMessage);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                {/* Header */}
                <div className="login-header">
                    <h1 className="app-logo">نسقلي</h1>
                    <p className="app-slogan">
                        مهام صغيرة، إنجازات كبيرة
                    </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="login-form">
                    {errors.general && (
                        <div className="error-banner">
                            {errors.general}
                        </div>
                    )}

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
                        {errors.password && (
                            <span className="field-error">{errors.password}</span>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="login-button"
                        disabled={authState.isLoading}
                    >
                        {authState.isLoading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
                    </button>

                    {/* Demo Credentials Helper */}
                    <div className="demo-helper">
                        <p>للتجربة: demo@example.com / password</p>
                    </div>
                </form>

                {/* Footer */}
                <div className="login-footer">
                    <p>
                        ليس لديك حساب؟{' '}
                        <button
                            type="button"
                            className="link-button"
                            onClick={onNavigateToRegister}
                        >
                            إنشاء حساب جديد
                        </button>
                    </p>

                    <button
                        type="button"
                        className="forgot-password-link"
                        onClick={() => console.log('Forgot password - placeholder')}
                    >
                        نسيت كلمة المرور؟
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;