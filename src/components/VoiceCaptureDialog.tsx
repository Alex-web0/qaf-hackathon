import React, { useState, useRef } from 'react';
import './VoiceCaptureDialog.css';

interface VoiceCaptureDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onTranscription: (text: string) => void;
    fieldName: string;
}

const VoiceCaptureDialog: React.FC<VoiceCaptureDialogProps> = ({
    isOpen,
    onClose,
    onTranscription,
    fieldName
}) => {
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [recordedText, setRecordedText] = useState('');
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [recordingTime, setRecordingTime] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const timerRef = useRef<number | null>(null);

    if (!isOpen) return null;

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            const chunks: BlobPart[] = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/wav' });
                setAudioBlob(blob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            // Start timer
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('لم نتمكن من الوصول إلى الميكروفون. يرجى التأكد من منح الإذن للتطبيق.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
    };

    const transcribeAudio = async () => {
        if (!audioBlob) return;

        setIsTranscribing(true);

        try {
            // This is a mock transcription - in reality, you'd send to a speech-to-text service
            // such as OpenAI Whisper, Google Speech-to-Text, or Azure Speech Service

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Mock transcription result
            const mockTranscription = "هذا نص تجريبي من التسجيل الصوتي. في التطبيق الحقيقي، سيتم إرسال الملف الصوتي إلى خدمة تحويل الكلام إلى نص.";

            setRecordedText(mockTranscription);

        } catch (error) {
            console.error('Transcription error:', error);
            alert('حدث خطأ في تحويل الصوت إلى نص. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsTranscribing(false);
        }
    };

    const handleConfirm = () => {
        if (recordedText) {
            onTranscription(recordedText);
        }
    };

    const handleReset = () => {
        setRecordedText('');
        setAudioBlob(null);
        setRecordingTime(0);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className="voice-capture-backdrop" onClick={handleBackdropClick}>
            <div className="voice-capture-dialog">
                {/* Header */}
                <div className="voice-header">
                    <h3 className="voice-title">تسجيل صوتي - {fieldName}</h3>
                    <button
                        className="voice-close-button"
                        onClick={onClose}
                        aria-label="إغلاق"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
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
                <div className="voice-content">
                    {/* Recording Indicator */}
                    <div className="recording-indicator">
                        <div className={`microphone-icon ${isRecording ? 'recording' : ''}`}>
                            🎤
                        </div>
                        {isRecording && (
                            <div className="recording-pulse">
                                <div className="pulse-ring pulse-1"></div>
                                <div className="pulse-ring pulse-2"></div>
                                <div className="pulse-ring pulse-3"></div>
                            </div>
                        )}
                    </div>

                    {/* Timer */}
                    {(isRecording || audioBlob) && (
                        <div className="recording-timer">
                            {formatTime(recordingTime)}
                        </div>
                    )}

                    {/* Status Text */}
                    <div className="status-text">
                        {isRecording
                            ? 'جاري التسجيل... اضغط إيقاف عند الانتهاء'
                            : audioBlob && !recordedText
                                ? 'تم التسجيل. اضغط "تحويل إلى نص" للمعالجة'
                                : recordedText
                                    ? 'تم تحويل التسجيل إلى نص بنجاح'
                                    : 'اضغط "بدء التسجيل" للبدء'
                        }
                    </div>

                    {/* Transcribed Text */}
                    {recordedText && (
                        <div className="transcribed-text">
                            <div className="text-label">النص المحول:</div>
                            <div className="text-content">{recordedText}</div>
                        </div>
                    )}

                    {/* Controls */}
                    <div className="voice-controls">
                        {!isRecording && !audioBlob && (
                            <button
                                className="voice-button primary"
                                onClick={startRecording}
                            >
                                بدء التسجيل
                            </button>
                        )}

                        {isRecording && (
                            <button
                                className="voice-button stop"
                                onClick={stopRecording}
                            >
                                إيقاف التسجيل
                            </button>
                        )}

                        {audioBlob && !recordedText && (
                            <>
                                <button
                                    className="voice-button secondary"
                                    onClick={handleReset}
                                >
                                    إعادة التسجيل
                                </button>
                                <button
                                    className="voice-button primary"
                                    onClick={transcribeAudio}
                                    disabled={isTranscribing}
                                >
                                    {isTranscribing ? 'جاري التحويل...' : 'تحويل إلى نص'}
                                </button>
                            </>
                        )}

                        {recordedText && (
                            <>
                                <button
                                    className="voice-button secondary"
                                    onClick={handleReset}
                                >
                                    إعادة التسجيل
                                </button>
                                <button
                                    className="voice-button success"
                                    onClick={handleConfirm}
                                >
                                    تأكيد الإدراج
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VoiceCaptureDialog;