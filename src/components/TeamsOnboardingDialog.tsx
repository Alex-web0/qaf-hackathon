import React, { useState } from 'react';
import { IconX, IconUsers, IconPlus, IconCheck } from '@tabler/icons-react';
import type { CreateTeamRequest } from '../types/teams';
import './TeamsOnboardingDialog.css';

interface TeamsOnboardingDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (teamData: CreateTeamRequest, members: string[]) => void;
}

type OnboardingStep = 'welcome' | 'create-team' | 'add-members' | 'done';

const TeamsOnboardingDialog: React.FC<TeamsOnboardingDialogProps> = ({
    isOpen,
    onClose,
    onComplete
}) => {
    const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
    const [teamData, setTeamData] = useState<CreateTeamRequest>({
        name: '',
        description: ''
    });
    const [memberEmails, setMemberEmails] = useState<string[]>([]);
    const [currentEmail, setCurrentEmail] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    if (!isOpen) return null;

    const handleNextStep = () => {
        switch (currentStep) {
            case 'welcome':
                setCurrentStep('create-team');
                break;
            case 'create-team':
                if (validateTeamData()) {
                    setCurrentStep('add-members');
                }
                break;
            case 'add-members':
                setCurrentStep('done');
                break;
            case 'done':
                onComplete(teamData, memberEmails);
                break;
        }
    };

    const handlePrevStep = () => {
        switch (currentStep) {
            case 'create-team':
                setCurrentStep('welcome');
                break;
            case 'add-members':
                setCurrentStep('create-team');
                break;
            case 'done':
                setCurrentStep('add-members');
                break;
        }
    };

    const validateTeamData = () => {
        const newErrors: Record<string, string> = {};

        if (!teamData.name.trim()) {
            newErrors.name = 'اسم الفريق مطلوب';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const addMember = () => {
        if (currentEmail.trim() && !memberEmails.includes(currentEmail.trim())) {
            setMemberEmails([...memberEmails, currentEmail.trim()]);
            setCurrentEmail('');
        }
    };

    const removeMember = (email: string) => {
        setMemberEmails(memberEmails.filter(e => e !== email));
    };

    const handleEmailKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addMember();
        }
    };

    const getStepIcon = () => {
        switch (currentStep) {
            case 'welcome':
                return <IconUsers size={32} stroke={1.5} />;
            case 'create-team':
                return <IconPlus size={32} stroke={1.5} />;
            case 'add-members':
                return <IconUsers size={32} stroke={1.5} />;
            case 'done':
                return <IconCheck size={32} stroke={1.5} />;
        }
    };

    const getStepTitle = () => {
        switch (currentStep) {
            case 'welcome':
                return 'مرحباً بك في الفرق!';
            case 'create-team':
                return 'إنشاء فريقك الأول';
            case 'add-members':
                return 'إضافة أعضاء الفريق';
            case 'done':
                return 'تم إنشاء الفريق بنجاح!';
        }
    };

    const getStepDescription = () => {
        switch (currentStep) {
            case 'welcome':
                return 'إدارة المهام مع فريقك، تتبع التقدم، وتحقيق أهدافكم معاً';
            case 'create-team':
                return 'اختر اسماً مميزاً لفريقك وأضف وصفاً اختيارياً';
            case 'add-members':
                return 'ادع أعضاء فريقك عبر البريد الإلكتروني (يمكنك إضافة المزيد لاحقاً)';
            case 'done':
                return 'فريقك جاهز! يمكنك الآن البدء في إدارة المهام والتعاون مع أعضاء فريقك';
        }
    };

    const canProceed = () => {
        switch (currentStep) {
            case 'welcome':
                return true;
            case 'create-team':
                return teamData.name.trim().length > 0;
            case 'add-members':
                return true; // Optional step
            case 'done':
                return true;
            default:
                return false;
        }
    };

    const getProgressWidth = () => {
        switch (currentStep) {
            case 'welcome':
                return '25%';
            case 'create-team':
                return '50%';
            case 'add-members':
                return '75%';
            case 'done':
                return '100%';
            default:
                return '0%';
        }
    };

    return (
        <div className="teams-onboarding-overlay">
            <div className="teams-onboarding-dialog">
                {/* Header */}
                <div className="onboarding-header">
                    <button
                        className="close-button"
                        onClick={onClose}
                        aria-label="إغلاق"
                    >
                        <IconX size={20} stroke={2} />
                    </button>

                    <div className="step-progress">
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: getProgressWidth() }}
                            />
                        </div>
                        <span className="step-indicator">
                            {currentStep === 'welcome' ? '1' :
                                currentStep === 'create-team' ? '2' :
                                    currentStep === 'add-members' ? '3' : '4'} من 4
                        </span>
                    </div>
                </div>

                {/* Content */}
                <div className="onboarding-content">
                    <div className="step-icon">
                        {getStepIcon()}
                    </div>

                    <h2 className="step-title">{getStepTitle()}</h2>
                    <p className="step-description">{getStepDescription()}</p>

                    {/* Step-specific content */}
                    {currentStep === 'create-team' && (
                        <div className="team-form">
                            <div className="form-group">
                                <label htmlFor="team-name">اسم الفريق *</label>
                                <input
                                    id="team-name"
                                    type="text"
                                    value={teamData.name}
                                    onChange={(e) => setTeamData({ ...teamData, name: e.target.value })}
                                    placeholder="مثال: فريق التطوير"
                                    className={errors.name ? 'error' : ''}
                                />
                                {errors.name && <span className="error-message">{errors.name}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="team-description">الوصف (اختياري)</label>
                                <textarea
                                    id="team-description"
                                    value={teamData.description}
                                    onChange={(e) => setTeamData({ ...teamData, description: e.target.value })}
                                    placeholder="وصف موجز عن الفريق وأهدافه"
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}

                    {currentStep === 'add-members' && (
                        <div className="members-form">
                            <div className="add-member-input">
                                <input
                                    type="email"
                                    value={currentEmail}
                                    onChange={(e) => setCurrentEmail(e.target.value)}
                                    onKeyPress={handleEmailKeyPress}
                                    placeholder="البريد الإلكتروني للعضو"
                                />
                                <button
                                    onClick={addMember}
                                    disabled={!currentEmail.trim()}
                                    className="add-member-btn"
                                >
                                    <IconPlus size={18} stroke={2} />
                                </button>
                            </div>

                            {memberEmails.length > 0 && (
                                <div className="members-list">
                                    <h4>الأعضاء المدعوون ({memberEmails.length})</h4>
                                    <div className="member-chips">
                                        {memberEmails.map((email) => (
                                            <div key={email} className="member-chip">
                                                <span>{email}</span>
                                                <button
                                                    onClick={() => removeMember(email)}
                                                    className="remove-member"
                                                >
                                                    <IconX size={14} stroke={2} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="onboarding-footer">
                    {currentStep !== 'welcome' && (
                        <button
                            onClick={handlePrevStep}
                            className="secondary-button"
                        >
                            السابق
                        </button>
                    )}

                    <button
                        onClick={handleNextStep}
                        disabled={!canProceed()}
                        className="primary-button"
                    >
                        {currentStep === 'done' ? 'فتح لوحة الفريق' : 'التالي'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TeamsOnboardingDialog;