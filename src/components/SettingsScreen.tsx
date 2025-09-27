import React from 'react';
import {
    IconSun,
    IconMoon,
    IconDeviceDesktop,
    IconVolume,
    IconVolumeOff,
    IconArrowRight,
    IconPalette
} from '@tabler/icons-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { useQuickFeedback } from '../contexts/FeedbackContext';
import type { ThemeMode, AccentColor } from '../types/preferences';
import './SettingsScreen.css';

interface SettingsScreenProps {
    onBack: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
    const { prefs, setThemeMode, setAccent, setSoundsEnabled } = usePreferences();
    const feedback = useQuickFeedback();

    const themeOptions: Array<{
        value: ThemeMode;
        label: string;
        icon: React.ReactNode;
        description: string;
    }> = [
            {
                value: 'light',
                label: 'فاتح',
                icon: <IconSun size={20} />,
                description: 'مظهر فاتح دائماً'
            },
            {
                value: 'dark',
                label: 'داكن',
                icon: <IconMoon size={20} />,
                description: 'مظهر داكن دائماً'
            },
            {
                value: 'system',
                label: 'تلقائي',
                icon: <IconDeviceDesktop size={20} />,
                description: 'يتبع إعدادات النظام'
            }
        ];

    const accentOptions: Array<{
        value: AccentColor;
        label: string;
        colorClass: string;
    }> = [
            { value: 'blue', label: 'أزرق أساسي', colorClass: 'accent-blue' },
            { value: 'teal', label: 'تيل أساسي', colorClass: 'accent-teal' },
            { value: 'indigo', label: 'نيلي أساسي', colorClass: 'accent-indigo' },
            { value: 'purple', label: 'بنفسجي أساسي', colorClass: 'accent-purple' }
        ];

    const handleThemeChange = (theme: ThemeMode) => {
        setThemeMode(theme);
        feedback.settingsSaved();
    };

    const handleAccentChange = (accent: AccentColor) => {
        setAccent(accent);
        feedback.settingsSaved();
    };

    const handleSoundToggle = () => {
        const newValue = !prefs.soundsEnabled;
        setSoundsEnabled(newValue);
        // Use different feedback based on whether sounds are being enabled or disabled
        if (newValue) {
            feedback.success();
        } else {
            feedback.info();
        }
    };

    return (
        <div className="settings-screen">
            <div className="settings-header">
                <button
                    className="back-button"
                    onClick={onBack}
                    aria-label="العودة"
                >
                    <IconArrowRight size={20} />
                </button>
                <h1 className="settings-title">الإعدادات</h1>
            </div>

            <div className="settings-content">
                {/* Theme Settings */}
                <section className="settings-section">
                    <div className="section-header">
                        <h2 className="section-title">المظهر</h2>
                        <p className="section-description">اختر مظهر التطبيق</p>
                    </div>

                    <div className="settings-grid">
                        {themeOptions.map((option) => (
                            <button
                                key={option.value}
                                className={`setting-tile ${prefs.themeMode === option.value ? 'active' : ''}`}
                                onClick={() => handleThemeChange(option.value)}
                            >
                                <div className="tile-icon">
                                    {option.icon}
                                </div>
                                <div className="tile-content">
                                    <div className="tile-label">{option.label}</div>
                                    <div className="tile-description">{option.description}</div>
                                </div>
                                <div className={`tile-indicator ${prefs.themeMode === option.value ? 'active' : ''}`} />
                            </button>
                        ))}
                    </div>
                </section>

                {/* Accent Color Settings */}
                <section className="settings-section">
                    <div className="section-header">
                        <IconPalette size={20} className="section-icon" />
                        <div>
                            <h2 className="section-title">الألوان الأساسية</h2>
                            <p className="section-description">اختر لوناً أساسياً للتطبيق</p>
                        </div>
                    </div>

                    <div className="accent-grid">
                        {accentOptions.map((option) => (
                            <button
                                key={option.value}
                                className={`accent-tile ${prefs.accent === option.value ? 'active' : ''}`}
                                onClick={() => handleAccentChange(option.value)}
                            >
                                <div className={`accent-preview ${option.colorClass}`} />
                                <span className="accent-label">{option.label}</span>
                                <div className={`accent-indicator ${prefs.accent === option.value ? 'active' : ''}`} />
                            </button>
                        ))}
                    </div>
                </section>

                {/* Sound Settings */}
                <section className="settings-section">
                    <div className="section-header">
                        <h2 className="section-title">الصوت</h2>
                        <p className="section-description">تأثيرات صوتية عند التفاعل</p>
                    </div>

                    <div className="settings-grid">
                        <button
                            className={`setting-tile sound-toggle ${prefs.soundsEnabled ? 'active' : ''}`}
                            onClick={handleSoundToggle}
                        >
                            <div className="tile-icon">
                                {prefs.soundsEnabled ? <IconVolume size={20} /> : <IconVolumeOff size={20} />}
                            </div>
                            <div className="tile-content">
                                <div className="tile-label">
                                    {prefs.soundsEnabled ? 'مفعل' : 'معطل'}
                                </div>
                                <div className="tile-description">
                                    {prefs.soundsEnabled ? 'تشغيل الأصوات' : 'إيقاف الأصوات'}
                                </div>
                            </div>
                            <div className={`tile-toggle ${prefs.soundsEnabled ? 'enabled' : 'disabled'}`}>
                                <div className="toggle-thumb" />
                            </div>
                        </button>
                    </div>
                </section>

                {/* App Info */}
                <section className="settings-section">
                    <div className="settings-info">
                        <p className="app-version">الإصدار 1.0.0</p>
                        <p className="app-description">تطبيق إدارة المهام الذكي</p>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default SettingsScreen;