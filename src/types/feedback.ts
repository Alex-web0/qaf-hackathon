// Feedback System Types and Interfaces

export type FeedbackType = 'success' | 'error' | 'warning' | 'info';
export type HapticIntensity = 'light' | 'medium' | 'heavy';
export type SoundType = 'success' | 'error' | 'warning' | 'info' | 'click' | 'toggle';

// Haptic feedback patterns for different devices
export interface HapticPattern {
    // Web Vibration API pattern (array of vibrate/pause durations in ms)
    vibration: number[];
    // iOS haptic feedback type (if supported)
    ios?: 'light' | 'medium' | 'heavy' | 'selection' | 'notification';
    // Android haptic feedback type
    android?: 'click' | 'double_click' | 'heavy_click' | 'tick';
    // Desktop fallback (visual shake animation)
    desktop?: {
        duration: number;
        intensity: number;
    };
}

// Sound effect configuration
export interface SoundConfig {
    enabled: boolean;
    volume: number; // 0-1
    frequency?: number; // For generated tones
    duration?: number; // For generated tones
}

// Visual feedback configuration
export interface VisualFeedback {
    showToast: boolean;
    showAnimation: boolean;
    animationType: 'checkmark' | 'cross' | 'warning' | 'info' | 'pulse' | 'shake';
    duration: number; // ms
    position: 'top' | 'center' | 'bottom';
}

// Complete feedback configuration
export interface FeedbackConfig {
    type: FeedbackType;
    message?: string;
    title?: string;
    haptic: HapticPattern;
    sound?: SoundConfig;
    visual?: VisualFeedback;
    autoHide?: boolean;
    duration?: number; // Auto-hide duration in ms
}

// Predefined feedback patterns
export const FEEDBACK_PATTERNS: Record<FeedbackType, HapticPattern> = {
    success: {
        vibration: [50, 50, 100], // Short-pause-medium
        ios: 'notification',
        android: 'click',
        desktop: { duration: 200, intensity: 2 }
    },
    error: {
        vibration: [100, 100, 100, 100, 200], // Double tap + long
        ios: 'heavy',
        android: 'heavy_click',
        desktop: { duration: 400, intensity: 5 }
    },
    warning: {
        vibration: [80, 50, 80], // Medium-pause-medium
        ios: 'medium',
        android: 'double_click',
        desktop: { duration: 300, intensity: 3 }
    },
    info: {
        vibration: [30], // Single light tap
        ios: 'light',
        android: 'tick',
        desktop: { duration: 150, intensity: 1 }
    }
};

// Sound frequencies for different feedback types
export const SOUND_FREQUENCIES: Record<SoundType, { frequency: number; duration: number }> = {
    success: { frequency: 800, duration: 150 },
    error: { frequency: 300, duration: 300 },
    warning: { frequency: 600, duration: 200 },
    info: { frequency: 500, duration: 100 },
    click: { frequency: 1000, duration: 50 },
    toggle: { frequency: 700, duration: 100 }
};

// Device capability detection
export interface DeviceCapabilities {
    hasVibration: boolean;
    hasHaptics: boolean;
    hasAudio: boolean;
    isMobile: boolean;
    isIOS: boolean;
    isAndroid: boolean;
    supportsWebVibration: boolean;
}

// Feedback context state
export interface FeedbackState {
    isEnabled: boolean;
    soundEnabled: boolean;
    hapticsEnabled: boolean;
    currentFeedback: FeedbackConfig | null;
    queue: FeedbackConfig[];
}

// Feedback context methods
export interface FeedbackContextType {
    state: FeedbackState;
    showFeedback: (config: Partial<FeedbackConfig>) => void;
    showSuccess: (options?: Partial<FeedbackConfig>) => void;
    showError: (options?: Partial<FeedbackConfig>) => void;
    showWarning: (options?: Partial<FeedbackConfig>) => void;
    showInfo: (options?: Partial<FeedbackConfig>) => void;
    triggerHaptic: (type: FeedbackType, intensity?: HapticIntensity) => void;
    playSound: (type: SoundType) => void;
    clearFeedback: () => void;
    updateSettings: (settings: Partial<Pick<FeedbackState, 'soundEnabled' | 'hapticsEnabled'>>) => void;
}

// Common feedback scenarios - Sounds and Haptics Only
export const FEEDBACK_SCENARIOS = {
    TASK_COMPLETED: {
        type: 'success' as FeedbackType,
        sound: {
            enabled: true,
            volume: 0.7
        }
    },
    TASK_ADDED: {
        type: 'success' as FeedbackType,
        sound: {
            enabled: true,
            volume: 0.6
        }
    },
    LOGIN_SUCCESS: {
        type: 'success' as FeedbackType,
        sound: {
            enabled: true,
            volume: 0.6
        }
    },
    LOGIN_ERROR: {
        type: 'error' as FeedbackType,
        sound: {
            enabled: true,
            volume: 0.8
        }
    },
    SETTINGS_SAVED: {
        type: 'success' as FeedbackType,
        sound: {
            enabled: true,
            volume: 0.5
        }
    },
    TEAM_JOINED: {
        type: 'success' as FeedbackType,
        sound: {
            enabled: true,
            volume: 0.6
        }
    },
    NETWORK_ERROR: {
        type: 'error' as FeedbackType,
        message: 'خطأ في الاتصال',
        visual: {
            showToast: true,
            showAnimation: true,
            animationType: 'cross' as const,
            duration: 4000,
            position: 'top' as const
        },
        autoHide: true,
        duration: 4000
    }
} as const;

// Utility function to detect device capabilities
export const detectDeviceCapabilities = (): DeviceCapabilities => {
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';

    return {
        hasVibration: typeof navigator !== 'undefined' && 'vibrate' in navigator,
        hasHaptics: typeof navigator !== 'undefined' && 'vibrate' in navigator,
        hasAudio: typeof Audio !== 'undefined',
        isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
        isIOS: /iPad|iPhone|iPod/.test(userAgent),
        isAndroid: /Android/.test(userAgent),
        supportsWebVibration: typeof navigator !== 'undefined' && 'vibrate' in navigator
    };
};

// Utility function to create default feedback config
export const createFeedbackConfig = (
    type: FeedbackType,
    overrides: Partial<FeedbackConfig> = {}
): FeedbackConfig => {
    const baseConfig: FeedbackConfig = {
        type,
        haptic: FEEDBACK_PATTERNS[type],
        sound: {
            enabled: true,
            volume: 0.5,
            ...SOUND_FREQUENCIES[type]
        }
        // No visual feedback - sounds and haptics only
    };

    return { ...baseConfig, ...overrides };
};