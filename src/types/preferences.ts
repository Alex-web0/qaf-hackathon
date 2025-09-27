// Preferences types and store
export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColor = 'blue' | 'teal' | 'indigo' | 'purple';

export interface Preferences {
    themeMode: ThemeMode;
    accent: AccentColor;
    soundsEnabled: boolean;
    hapticsEnabled: boolean;
}

export interface PreferencesStore {
    prefs: Preferences;
    setThemeMode: (mode: ThemeMode) => void;
    setAccent: (accent: AccentColor) => void;
    setSoundsEnabled: (enabled: boolean) => void;
    setHapticsEnabled: (enabled: boolean) => void;
}

// Default preferences
export const defaultPreferences: Preferences = {
    themeMode: 'dark',
    accent: 'purple',
    soundsEnabled: true,
    hapticsEnabled: true
};

// Accent color mappings
export const accentColors = {
    blue: {
        primary: '#4285f4',
        secondary: '#1a73e8',
        light: '#8ab4f8',
        dark: '#1a73e8'
    },
    teal: {
        primary: '#20c997',
        secondary: '#0d9488',
        light: '#5eead4',
        dark: '#0f766e'
    },
    indigo: {
        primary: '#6366f1',
        secondary: '#4f46e5',
        light: '#a5b4fc',
        dark: '#4338ca'
    },
    purple: {
        primary: '#bf5af2',
        secondary: '#a855f7',
        light: '#d8b4fe',
        dark: '#9333ea'
    }
};

// Storage keys
export const STORAGE_KEYS = {
    PREFERENCES: 'app_preferences'
};

// Utility functions
export const getStoredPreferences = (): Preferences => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
        if (stored) {
            const parsed = JSON.parse(stored);
            return { ...defaultPreferences, ...parsed };
        }
    } catch (error) {
        console.error('Error loading preferences:', error);
    }
    return defaultPreferences;
};

export const storePreferences = (preferences: Preferences): void => {
    try {
        localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
        console.error('Error storing preferences:', error);
    }
};

export const applyTheme = (preferences: Preferences): void => {
    const root = document.documentElement;
    const colors = accentColors[preferences.accent];

    // Apply accent colors with theme-aware adjustments
    root.style.setProperty('--primary-purple', colors.primary);
    root.style.setProperty('--secondary-purple', colors.secondary);
    root.style.setProperty('--neon-purple', colors.primary);
    root.style.setProperty('--accent-purple', colors.light);
    root.style.setProperty('--light-purple', colors.light);
    root.style.setProperty('--medium-purple', colors.secondary);
    root.style.setProperty('--dark-purple', colors.dark);

    // Determine actual theme mode
    let actualMode = preferences.themeMode;
    if (preferences.themeMode === 'system') {
        actualMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    // Apply theme mode
    root.setAttribute('data-theme', actualMode);

    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
        metaThemeColor.setAttribute('content', actualMode === 'dark' ? '#000000' : '#FFFFFF');
    }

    // Update body classes for theme
    document.body.className = document.body.className.replace(/theme-\w+/g, '');
    document.body.classList.add(`theme-${actualMode}`);

    // Update color-scheme for proper browser UI
    root.style.setProperty('color-scheme', actualMode);

    // Dispatch custom event for components that need to react to theme changes
    window.dispatchEvent(new CustomEvent('themeChanged', {
        detail: { theme: actualMode, accent: preferences.accent }
    }));
};