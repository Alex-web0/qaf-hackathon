import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type {
    Preferences,
    PreferencesStore,
    ThemeMode,
    AccentColor
} from '../types/preferences';
import {
    defaultPreferences,
    getStoredPreferences,
    storePreferences,
    applyTheme
} from '../types/preferences';

const PreferencesContext = createContext<PreferencesStore | undefined>(undefined);

interface PreferencesProviderProps {
    children: ReactNode;
}

export const PreferencesProvider: React.FC<PreferencesProviderProps> = ({ children }) => {
    const [prefs, setPrefs] = useState<Preferences>(defaultPreferences);

    // Load preferences on mount
    useEffect(() => {
        const storedPrefs = getStoredPreferences();
        setPrefs(storedPrefs);
        applyTheme(storedPrefs);
    }, []);

    // Listen for system theme changes
    useEffect(() => {
        if (prefs.themeMode === 'system') {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            const handleChange = () => applyTheme(prefs);

            mediaQuery.addEventListener('change', handleChange);
            return () => mediaQuery.removeEventListener('change', handleChange);
        }
    }, [prefs.themeMode]);

    const updatePreferences = (newPrefs: Preferences) => {
        setPrefs(newPrefs);
        storePreferences(newPrefs);
        applyTheme(newPrefs);
    };

    const setThemeMode = (mode: ThemeMode) => {
        const newPrefs = { ...prefs, themeMode: mode };
        updatePreferences(newPrefs);
    };

    const setAccent = (accent: AccentColor) => {
        const newPrefs = { ...prefs, accent };
        updatePreferences(newPrefs);
    };

    const setSoundsEnabled = (soundsEnabled: boolean) => {
        const newPrefs = { ...prefs, soundsEnabled };
        updatePreferences(newPrefs);
    };

    const setHapticsEnabled = (hapticsEnabled: boolean) => {
        const newPrefs = { ...prefs, hapticsEnabled };
        updatePreferences(newPrefs);
    };

    const store: PreferencesStore = {
        prefs,
        setThemeMode,
        setAccent,
        setSoundsEnabled,
        setHapticsEnabled
    };

    return (
        <PreferencesContext.Provider value={store}>
            {children}
        </PreferencesContext.Provider>
    );
};

export const usePreferences = (): PreferencesStore => {
    const context = useContext(PreferencesContext);
    if (context === undefined) {
        throw new Error('usePreferences must be used within a PreferencesProvider');
    }
    return context;
};