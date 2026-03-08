import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {Appearance, ColorSchemeName, useColorScheme} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppTheme, ThemeName, themes} from '../theme/themes';

type ThemePreference = ThemeName | 'system';

interface ThemeContextValue {
  theme: AppTheme;
  themeName: ThemeName;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const STORAGE_KEY = 'wikidenia.theme.preference';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const getSystemTheme = (scheme: ColorSchemeName): ThemeName =>
  scheme === 'dark' ? 'dark' : 'light';

export const ThemeProvider: React.FC<React.PropsWithChildren> = ({children}) => {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  // Track the device color scheme via the hook so OEM skins (e.g. Samsung OneUI)
  // trigger reliable updates when the user changes appearance.
  const systemColorScheme = useColorScheme();
  const [systemTheme, setSystemTheme] = useState<ThemeName>(
    getSystemTheme(systemColorScheme ?? Appearance.getColorScheme()),
  );

  useEffect(() => {
    const loadPreference = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPreferenceState(stored);
        }
      } catch (error) {
        console.warn('[Theme] Failed to load preference', error);
      }
    };
    loadPreference();
  }, []);

  // Keep system theme in sync with device appearance
  useEffect(() => {
    if (systemColorScheme) {
      setSystemTheme(getSystemTheme(systemColorScheme));
    }
  }, [systemColorScheme]);

  const setPreference = useCallback(async (next: ThemePreference) => {
    try {
      setPreferenceState(next);
      await AsyncStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      console.warn('[Theme] Failed to persist preference', error);
    }
  }, []);

  const toggleTheme = useCallback(async () => {
    const target: ThemePreference =
      preference === 'system'
        ? systemTheme === 'dark'
          ? 'light'
          : 'dark'
        : preference === 'dark'
        ? 'light'
        : 'dark';
    await setPreference(target);
  }, [preference, setPreference, systemTheme]);

  const themeName = preference === 'system' ? systemTheme : preference;
  const theme = useMemo(() => themes[themeName], [themeName]);

  const value = useMemo(
    () => ({
      theme,
      themeName,
      preference,
      setPreference,
      toggleTheme,
    }),
    [theme, themeName, preference, setPreference, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};


