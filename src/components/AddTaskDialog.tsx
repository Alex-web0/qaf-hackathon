import React, { useState, useRef } from 'react';
import VoiceCaptureDialog from './VoiceCaptureDialog';
import './AddTaskDialog.css';

interface AddTaskDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onCreateTask: (taskData: TaskCreationData) => void;
}

export interface TaskCreationData {
    raw_text: string;
    notes?: string;
    source: 'manual' | 'voice' | 'platform';
    platform_meta?: {
        provider?: string;
        payloadRef?: string;
    };
    priority?: 'low' | 'medium' | 'high';
    category?: string;
}

const AddTaskDialog: React.FC<AddTaskDialogProps> = ({
    isOpen,
    onClose,
    onCreateTask
}) => {
    const [taskDescription, setTaskDescription] = useState('');
    const [notes, setNotes] = useState('');
    const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [category, setCategory] = useState('');
    const [showVoiceCapture, setShowVoiceCapture] = useState(false);
    const [currentVoiceField, setCurrentVoiceField] = useState<'description' | 'notes'>('description');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const taskDescriptionRef = useRef<HTMLTextAreaElement>(null);
    const notesRef = useRef<HTMLTextAreaElement>(null);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!taskDescription.trim()) return;

        setIsSubmitting(true);

        const taskData: TaskCreationData = {
            raw_text: taskDescription.trim(),
            notes: notes.trim() || undefined,
            source: 'manual',
            priority,
            category: category || undefined
        };

        try {
            await onCreateTask(taskData);
            // Reset form
            setTaskDescription('');
            setNotes('');
            setPriority('medium');
            setCategory('');
        } catch (error) {
            console.error('Error creating task:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVoiceCapture = (field: 'description' | 'notes') => {
        setCurrentVoiceField(field);
        setShowVoiceCapture(true);
    };

    const handleVoiceResult = (transcription: string) => {
        if (currentVoiceField === 'description') {
            setTaskDescription(prev => prev + (prev ? ' ' : '') + transcription);
        } else {
            setNotes(prev => prev + (prev ? ' ' : '') + transcription);
        }
        setShowVoiceCapture(false);
    };

    const handlePaste = async (field: 'description' | 'notes') => {
        try {
            const text = await navigator.clipboard.readText();
            if (field === 'description') {
                setTaskDescription(prev => prev + (prev ? '\n' : '') + text);
            } else {
                setNotes(prev => prev + (prev ? '\n' : '') + text);
            }
        } catch (err) {
            console.log('Clipboard access denied');
        }
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <>
            <div className="add-task-backdrop" onClick={handleBackdropClick}>
                <div className="add-task-dialog">
                    {/* Header */}
                    <div className="dialog-header">
                        <h2 className="dialog-title">إضافة مهمة جديدة</h2>
                        <button
                            className="close-button"
                            onClick={onClose}
                            aria-label="إغلاق"
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M18 6L6 18M6 6l12 12"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>
                    </div>

                    {/* Content */}
                    <form className="dialog-content" onSubmit={handleSubmit}>
                        {/* Task Description */}
                        <div className="field-group">
                            <label className="field-label">وصف المهمة</label>
                            <div className="field-container">
                                <textarea
                                    ref={taskDescriptionRef}
                                    className="field-input multiline"
                                    value={taskDescription}
                                    onChange={(e) => setTaskDescription(e.target.value)}
                                    placeholder="اكتب وصف المهمة، يمكنك لصق نص من الإيميل أو أي مصدر آخر..."
                                    rows={4}
                                    required
                                />
                                <div className="field-actions">
                                    <button
                                        type="button"
                                        className="action-button voice-button"
                                        onClick={() => handleVoiceCapture('description')}
                                        title="تسجيل صوتي"
                                    >
                                        🎤
                                    </button>
                                    <button
                                        type="button"
                                        className="action-button paste-button"
                                        onClick={() => handlePaste('description')}
                                        title="لصق من الحافظة"
                                    >
                                        📋
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="field-group">
                            <label className="field-label">ملاحظات إضافية (اختياري)</label>
                            <div className="field-container">
                                <textarea
                                    ref={notesRef}
                                    className="field-input multiline"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="أي ملاحظات أو تفاصيل إضافية..."
                                    rows={3}
                                />
                                <div className="field-actions">
                                    <button
                                        type="button"
                                        className="action-button voice-button"
                                        onClick={() => handleVoiceCapture('notes')}
                                        title="تسجيل صوتي"
                                    >
                                        🎤
                                    </button>
                                    <button
                                        type="button"
                                        className="action-button paste-button"
                                        onClick={() => handlePaste('notes')}
                                        title="لصق من الحافظة"
                                    >
                                        📋
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Secondary Options */}
                        <div className="secondary-options">
                            {/* Priority */}
                            <div className="option-group">
                                <label className="field-label">الأولوية</label>
                                <div className="priority-chips">
                                    {(['low', 'medium', 'high'] as const).map(p => (
                                        <button
                                            key={p}
                                            type="button"
                                            className={`priority-chip ${priority === p ? 'active' : ''}`}
                                            onClick={() => setPriority(p)}
                                        >
                                            {p === 'low' ? 'منخفضة' : p === 'medium' ? 'متوسطة' : 'عالية'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Category */}
                            <div className="option-group">
                                <label className="field-label">الفئة (اختياري)</label>
                                <input
                                    type="text"
                                    className="field-input"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    placeholder="مثل: العمل، الشخصي، التعلم..."
                                />
                            </div>
                        </div>
                    </form>

                    {/* Footer */}
                    <div className="dialog-footer">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            className="primary-button"
                            onClick={handleSubmit}
                            disabled={!taskDescription.trim() || isSubmitting}
                        >
                            {isSubmitting ? 'جاري الإنشاء...' : 'إنشاء المهمة'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Voice Capture Dialog */}
            {showVoiceCapture && (
                <VoiceCaptureDialog
                    isOpen={showVoiceCapture}
                    onClose={() => setShowVoiceCapture(false)}
                    onTranscription={handleVoiceResult}
                    fieldName={currentVoiceField === 'description' ? 'وصف المهمة' : 'الملاحظات'}
                />
            )}
        </>
    );
};

export default AddTaskDialog;