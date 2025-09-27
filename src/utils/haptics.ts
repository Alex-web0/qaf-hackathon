// Cross-platform haptic feedback utilities

import type {
    HapticPattern,
    HapticIntensity,
    FeedbackType,
    // DeviceCapabilities,
    SoundType,
    SoundConfig
} from '../types/feedback';
import { FEEDBACK_PATTERNS, SOUND_FREQUENCIES, detectDeviceCapabilities } from '../types/feedback';

// Audio context for sound generation
let audioContext: AudioContext | null = null;
let isAudioInitialized = false;

// Initialize audio context (must be called after user interaction)
export const initializeAudio = (): void => {
    if (typeof window === 'undefined') {
        console.log('Window undefined, skipping audio init');
        return;
    }

    if (isAudioInitialized) {
        console.log('Audio already initialized');
        return;
    }

    try {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        isAudioInitialized = true;
        console.log('Audio context initialized successfully:', audioContext);

        // Resume context if suspended (required by some browsers)
        if (audioContext.state === 'suspended') {
            console.log('Audio context suspended, attempting to resume...');
            audioContext.resume().then(() => {
                console.log('Audio context resumed successfully');
            }).catch((err) => {
                console.error('Failed to resume audio context:', err);
            });
        }
    } catch (error) {
        console.error('Audio context not supported:', error);
    }
};

// Generate and play a tone
export const playTone = (frequency: number, duration: number, volume: number = 0.5): void => {
    console.log('playTone called:', { frequency, duration, volume, audioContext, isAudioInitialized });

    if (!audioContext || !isAudioInitialized) {
        console.warn('Audio not initialized, attempting to initialize...');
        initializeAudio();
        if (!audioContext) {
            console.error('Failed to initialize audio context');
            return;
        }
    }

    try {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + duration / 1000);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);

        console.log('Successfully played tone');
    } catch (error) {
        console.error('Error playing tone:', error);
    }
};

// Play sound effect based on type
export const playSound = (type: SoundType, config?: Partial<SoundConfig>): void => {
    console.log('playSound called:', { type, config, isAudioInitialized });

    if (!isAudioInitialized) {
        console.log('Audio not initialized, initializing...');
        initializeAudio();
    }

    const soundConfig = SOUND_FREQUENCIES[type];
    const volume = config?.volume ?? 0.5;

    console.log('Sound config:', { soundConfig, volume, enabled: config?.enabled });

    if (config?.enabled === false) {
        console.log('Sound disabled by config');
        return;
    }

    playTone(soundConfig.frequency, soundConfig.duration, volume);
};

// Web Vibration API wrapper
export const triggerVibration = (pattern: number[]): boolean => {
    if (typeof navigator === 'undefined' || !navigator.vibrate) {
        return false;
    }

    try {
        navigator.vibrate(pattern);
        return true;
    } catch (error) {
        console.warn('Vibration not supported:', error);
        return false;
    }
};

// iOS Haptic Feedback (if supported)
export const triggerIOSHaptic = (_type: 'light' | 'medium' | 'heavy' | 'selection' | 'notification'): boolean => {
    // Check for iOS haptic feedback support
    if (typeof window === 'undefined') return false;

    try {
        // iOS Haptic Feedback through Taptic Engine
        if ('DeviceMotionEvent' in window && typeof (window as any).DeviceMotionEvent.requestPermission === 'function') {
            // This is a simplified approach - in a real app you'd use a Capacitor plugin
            // or Cordova plugin for proper iOS haptic feedback
            return triggerVibration(FEEDBACK_PATTERNS.success.vibration);
        }

        // Fallback to web vibration
        return triggerVibration(FEEDBACK_PATTERNS.success.vibration);
    } catch (error) {
        console.warn('iOS haptic feedback not available:', error);
        return false;
    }
};

// Android Haptic Feedback
export const triggerAndroidHaptic = (type: 'click' | 'double_click' | 'heavy_click' | 'tick'): boolean => {
    const patterns = {
        click: [10],
        double_click: [10, 50, 10],
        heavy_click: [50],
        tick: [5]
    };

    return triggerVibration(patterns[type]);
};

// Desktop visual feedback (shake animation)
export const triggerDesktopFeedback = (element: HTMLElement | null, intensity: number, duration: number): void => {
    if (!element) return;

    const className = `shake-feedback-${intensity}`;

    // Add CSS animation class
    element.classList.add(className);

    // Remove after animation completes
    setTimeout(() => {
        element.classList.remove(className);
    }, duration);
};

// Main haptic feedback function
export const triggerHapticFeedback = (
    type: FeedbackType,
    _intensity: HapticIntensity = 'medium',
    element?: HTMLElement | null
): void => {
    const capabilities = detectDeviceCapabilities();
    const pattern = FEEDBACK_PATTERNS[type];

    let success = false;

    // Try platform-specific haptic feedback first
    if (capabilities.isIOS && pattern.ios) {
        success = triggerIOSHaptic(pattern.ios);
    } else if (capabilities.isAndroid && pattern.android) {
        success = triggerAndroidHaptic(pattern.android);
    }

    // Fallback to web vibration API
    if (!success && capabilities.supportsWebVibration) {
        success = triggerVibration(pattern.vibration);
    }

    // Desktop fallback - visual feedback
    if (!success && pattern.desktop && element) {
        triggerDesktopFeedback(element, pattern.desktop.intensity, pattern.desktop.duration);
    }
};

// Enhanced haptic feedback with custom patterns
export const triggerCustomHaptic = (pattern: HapticPattern, element?: HTMLElement | null): void => {
    const capabilities = detectDeviceCapabilities();

    let success = false;

    // Try platform-specific feedback
    if (capabilities.isIOS && pattern.ios) {
        success = triggerIOSHaptic(pattern.ios);
    } else if (capabilities.isAndroid && pattern.android) {
        success = triggerAndroidHaptic(pattern.android);
    }

    // Web vibration fallback
    if (!success && capabilities.supportsWebVibration) {
        success = triggerVibration(pattern.vibration);
    }

    // Desktop visual feedback
    if (!success && pattern.desktop && element) {
        triggerDesktopFeedback(element, pattern.desktop.intensity, pattern.desktop.duration);
    }
};

// Utility to create shake animation CSS
export const createShakeAnimationCSS = (): string => {
    return `
        @keyframes shake-feedback-1 {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-2px); }
            75% { transform: translateX(2px); }
        }
        
        @keyframes shake-feedback-2 {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-3px); }
            40% { transform: translateX(3px); }
            60% { transform: translateX(-3px); }
            80% { transform: translateX(3px); }
        }
        
        @keyframes shake-feedback-3 {
            0%, 100% { transform: translateX(0); }
            10% { transform: translateX(-4px); }
            20% { transform: translateX(4px); }
            30% { transform: translateX(-4px); }
            40% { transform: translateX(4px); }
            50% { transform: translateX(-4px); }
            60% { transform: translateX(4px); }
            70% { transform: translateX(-4px); }
            80% { transform: translateX(4px); }
            90% { transform: translateX(-4px); }
        }
        
        @keyframes shake-feedback-4 {
            0%, 100% { transform: translateX(0); }
            10% { transform: translateX(-5px) rotate(-1deg); }
            20% { transform: translateX(5px) rotate(1deg); }
            30% { transform: translateX(-5px) rotate(-1deg); }
            40% { transform: translateX(5px) rotate(1deg); }
            50% { transform: translateX(-5px) rotate(-1deg); }
            60% { transform: translateX(5px) rotate(1deg); }
            70% { transform: translateX(-5px) rotate(-1deg); }
            80% { transform: translateX(5px) rotate(1deg); }
            90% { transform: translateX(-5px) rotate(-1deg); }
        }
        
        @keyframes shake-feedback-5 {
            0%, 100% { transform: translateX(0) scale(1); }
            10% { transform: translateX(-6px) rotate(-2deg) scale(1.02); }
            20% { transform: translateX(6px) rotate(2deg) scale(1.02); }
            30% { transform: translateX(-6px) rotate(-2deg) scale(1.02); }
            40% { transform: translateX(6px) rotate(2deg) scale(1.02); }
            50% { transform: translateX(-6px) rotate(-2deg) scale(1.02); }
            60% { transform: translateX(6px) rotate(2deg) scale(1.02); }
            70% { transform: translateX(-6px) rotate(-2deg) scale(1.02); }
            80% { transform: translateX(6px) rotate(2deg) scale(1.02); }
            90% { transform: translateX(-6px) rotate(-2deg) scale(1.02); }
        }
        
        .shake-feedback-1 { animation: shake-feedback-1 0.15s ease-in-out; }
        .shake-feedback-2 { animation: shake-feedback-2 0.2s ease-in-out; }
        .shake-feedback-3 { animation: shake-feedback-3 0.3s ease-in-out; }
        .shake-feedback-4 { animation: shake-feedback-4 0.4s ease-in-out; }
        .shake-feedback-5 { animation: shake-feedback-5 0.4s ease-in-out; }
        
        /* Reduce motion for accessibility */
        @media (prefers-reduced-motion: reduce) {
            .shake-feedback-1,
            .shake-feedback-2,
            .shake-feedback-3,
            .shake-feedback-4,
            .shake-feedback-5 {
                animation: none;
                background: var(--accent-primary);
                animation: pulse-feedback 0.2s ease-in-out;
            }
            
            @keyframes pulse-feedback {
                0%, 100% { background: var(--bg-secondary); }
                50% { background: var(--accent-bg); }
            }
        }
    `;
};

// Inject shake animation CSS into document
export const injectShakeAnimationCSS = (): void => {
    if (typeof document === 'undefined') return;

    const existingStyle = document.getElementById('haptic-feedback-styles');
    if (existingStyle) return;

    const style = document.createElement('style');
    style.id = 'haptic-feedback-styles';
    style.textContent = createShakeAnimationCSS();
    document.head.appendChild(style);
};

// Initialize haptic feedback system
export const initializeHapticFeedback = (): void => {
    // Initialize audio on first user interaction
    const initAudioOnInteraction = () => {
        initializeAudio();
        document.removeEventListener('click', initAudioOnInteraction);
        document.removeEventListener('touchstart', initAudioOnInteraction);
    };

    if (typeof document !== 'undefined') {
        document.addEventListener('click', initAudioOnInteraction, { once: true });
        document.addEventListener('touchstart', initAudioOnInteraction, { once: true });

        // Inject CSS animations
        injectShakeAnimationCSS();
    }
};

// Utility function to test haptic feedback
export const testHapticFeedback = (): void => {
    console.log('Testing haptic feedback...');
    const capabilities = detectDeviceCapabilities();
    console.log('Device capabilities:', capabilities);

    // Test each feedback type
    setTimeout(() => {
        console.log('Testing success haptic...');
        triggerHapticFeedback('success');
        playSound('success');
    }, 1000);

    setTimeout(() => {
        console.log('Testing error haptic...');
        triggerHapticFeedback('error');
        playSound('error');
    }, 2000);

    setTimeout(() => {
        console.log('Testing warning haptic...');
        triggerHapticFeedback('warning');
        playSound('warning');
    }, 3000);

    setTimeout(() => {
        console.log('Testing info haptic...');
        triggerHapticFeedback('info');
        playSound('info');
    }, 4000);
};