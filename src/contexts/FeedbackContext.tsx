// Feedback System React Context

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import type {
    FeedbackState,
    FeedbackContextType,
    FeedbackConfig,
    FeedbackType,
    HapticIntensity,
    SoundType
} from '../types/feedback';
import {
    FEEDBACK_SCENARIOS,
    createFeedbackConfig,
    detectDeviceCapabilities
} from '../types/feedback';
import {
    triggerHapticFeedback,
    playSound,
    initializeHapticFeedback,
    initializeAudio
} from '../utils/haptics';
import { usePreferences } from './PreferencesContext';

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

interface FeedbackProviderProps {
    children: ReactNode;
}

export const FeedbackProvider: React.FC<FeedbackProviderProps> = ({ children }) => {
    const { prefs } = usePreferences();
    const [state, setState] = useState<FeedbackState>({
        isEnabled: true,
        soundEnabled: prefs.soundsEnabled,
        hapticsEnabled: prefs.hapticsEnabled,
        currentFeedback: null,
        queue: []
    });

    const timeoutRef = useRef<number | null>(null);
    const deviceCapabilities = useRef(detectDeviceCapabilities());

    // Update feedback settings when preferences change
    useEffect(() => {
        setState(prev => ({
            ...prev,
            soundEnabled: prefs.soundsEnabled,
            hapticsEnabled: prefs.hapticsEnabled
        }));
    }, [prefs.soundsEnabled, prefs.hapticsEnabled]);

    // Initialize haptic feedback system
    useEffect(() => {
        initializeHapticFeedback();

        // Initialize audio on first user interaction
        const handleFirstInteraction = () => {
            initializeAudio();
            document.removeEventListener('click', handleFirstInteraction);
            document.removeEventListener('touchstart', handleFirstInteraction);
        };

        document.addEventListener('click', handleFirstInteraction);
        document.addEventListener('touchstart', handleFirstInteraction);

        return () => {
            document.removeEventListener('click', handleFirstInteraction);
            document.removeEventListener('touchstart', handleFirstInteraction);
        };
    }, []);

    // Process feedback queue
    useEffect(() => {
        if (state.currentFeedback || state.queue.length === 0) return;

        const nextFeedback = state.queue[0];
        setState(prev => ({
            ...prev,
            currentFeedback: nextFeedback,
            queue: prev.queue.slice(1)
        }));

        // Auto-hide feedback if configured
        if (nextFeedback.autoHide && nextFeedback.duration) {
            timeoutRef.current = setTimeout(() => {
                clearFeedback();
            }, nextFeedback.duration);
        }
    }, [state.currentFeedback, state.queue]);

    // Clear timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const clearFeedback = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        setState(prev => ({
            ...prev,
            currentFeedback: null
        }));
    }, []);

    const showFeedback = useCallback((config: Partial<FeedbackConfig>) => {
        console.log('showFeedback called:', { config, state });

        if (!state.isEnabled) {
            console.log('Feedback disabled');
            return;
        }

        const feedbackConfig = createFeedbackConfig(
            config.type || 'info',
            config
        );

        console.log('Feedback config created:', feedbackConfig);

        // Trigger haptic feedback
        if (state.hapticsEnabled && deviceCapabilities.current.hasHaptics) {
            console.log('Triggering haptic feedback');
            triggerHapticFeedback(feedbackConfig.type);
        }

        // Play sound
        if (state.soundEnabled && feedbackConfig.sound?.enabled) {
            const soundType: SoundType = feedbackConfig.type === 'error' ? 'error' :
                feedbackConfig.type === 'success' ? 'success' :
                    feedbackConfig.type === 'warning' ? 'warning' : 'info';
            console.log('Playing sound:', { soundType, soundConfig: feedbackConfig.sound });
            playSound(soundType, feedbackConfig.sound);
        } else {
            console.log('Sound not played:', {
                soundEnabled: state.soundEnabled,
                soundConfigEnabled: feedbackConfig.sound?.enabled
            });
        }

        // No visual feedback - only sounds and haptics
    }, [state.isEnabled, state.hapticsEnabled, state.soundEnabled]);

    const showSuccess = useCallback((options?: Partial<FeedbackConfig>) => {
        showFeedback({
            ...FEEDBACK_SCENARIOS.TASK_COMPLETED,
            ...options,
            type: 'success'
        });
    }, [showFeedback]);

    const showError = useCallback((options?: Partial<FeedbackConfig>) => {
        showFeedback({
            ...FEEDBACK_SCENARIOS.LOGIN_ERROR,
            ...options,
            type: 'error'
        });
    }, [showFeedback]);

    const showWarning = useCallback((options?: Partial<FeedbackConfig>) => {
        showFeedback({
            ...options,
            type: 'warning'
        });
    }, [showFeedback]);

    const showInfo = useCallback((options?: Partial<FeedbackConfig>) => {
        showFeedback({
            ...options,
            type: 'info'
        });
    }, [showFeedback]);

    const triggerHaptic = useCallback((type: FeedbackType, intensity: HapticIntensity = 'medium') => {
        if (!state.hapticsEnabled) return;
        triggerHapticFeedback(type, intensity);
    }, [state.hapticsEnabled]);

    const playSoundEffect = useCallback((type: SoundType) => {
        if (!state.soundEnabled) return;
        playSound(type);
    }, [state.soundEnabled]);

    const updateSettings = useCallback((settings: Partial<Pick<FeedbackState, 'soundEnabled' | 'hapticsEnabled'>>) => {
        setState(prev => ({
            ...prev,
            ...settings
        }));
    }, []);

    // Quick feedback methods for common scenarios
    const taskCompleted = useCallback(() => {
        showFeedback({
            ...FEEDBACK_SCENARIOS.TASK_COMPLETED
        });
    }, [showFeedback]);

    const taskAdded = useCallback(() => {
        showFeedback({
            ...FEEDBACK_SCENARIOS.TASK_ADDED
        });
    }, [showFeedback]);

    const settingsSaved = useCallback(() => {
        showFeedback(FEEDBACK_SCENARIOS.SETTINGS_SAVED);
    }, [showFeedback]);

    const loginSuccess = useCallback(() => {
        showFeedback(FEEDBACK_SCENARIOS.LOGIN_SUCCESS);
    }, [showFeedback]);

    const loginError = useCallback(() => {
        showFeedback({
            ...FEEDBACK_SCENARIOS.LOGIN_ERROR
        });
    }, [showFeedback]);

    const teamJoined = useCallback(() => {
        showFeedback(FEEDBACK_SCENARIOS.TEAM_JOINED);
    }, [showFeedback]);

    const networkError = useCallback(() => {
        showFeedback(FEEDBACK_SCENARIOS.NETWORK_ERROR);
    }, [showFeedback]);

    const contextValue: FeedbackContextType & {
        // Additional convenience methods
        taskCompleted: (message?: string) => void;
        taskAdded: (message?: string) => void;
        settingsSaved: () => void;
        loginSuccess: () => void;
        loginError: (message?: string) => void;
        teamJoined: () => void;
        networkError: () => void;
    } = {
        state,
        showFeedback,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        triggerHaptic,
        playSound: playSoundEffect,
        clearFeedback,
        updateSettings,
        // Convenience methods
        taskCompleted,
        taskAdded,
        settingsSaved,
        loginSuccess,
        loginError,
        teamJoined,
        networkError
    };

    return (
        <FeedbackContext.Provider value={contextValue}>
            {children}
        </FeedbackContext.Provider>
    );
};

export const useFeedback = () => {
    const context = useContext(FeedbackContext);
    if (context === undefined) {
        throw new Error('useFeedback must be used within a FeedbackProvider');
    }
    return context;
};

// Hook for quick feedback actions
export const useQuickFeedback = () => {
    const feedback = useFeedback();

    return {
        success: feedback.showSuccess,
        error: feedback.showError,
        warning: feedback.showWarning,
        info: feedback.showInfo,
        haptic: feedback.triggerHaptic,
        sound: feedback.playSound,
        taskCompleted: (feedback as any).taskCompleted,
        taskAdded: (feedback as any).taskAdded,
        settingsSaved: (feedback as any).settingsSaved,
        loginSuccess: (feedback as any).loginSuccess,
        loginError: (feedback as any).loginError,
        teamJoined: (feedback as any).teamJoined,
        networkError: (feedback as any).networkError
    };
};