import colors from './colors';

export type ThemeName = 'light' | 'dark';

export interface AppTheme {
  name: ThemeName;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    card: string;
    border: string;
    text: string;
    textSecondary: string;
    muted: string;
    success: string;
    error: string;
    warning: string;
    info: string;
    statusBar: {
      style: 'light-content' | 'dark-content';
      background: string;
    };
  };
}

const shared = {
  primary: colors.primary,
  secondary: colors.secondary,
  success: colors.success,
  error: colors.error,
  warning: colors.warning,
  info: colors.info,
};

export const lightTheme: AppTheme = {
  name: 'light',
  colors: {
    ...shared,
    background: '#F6F8FB',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    border: 'rgba(0,0,0,0.12)',
    text: '#0B0C0F',
    textSecondary: '#50535A',
    muted: '#9CA0AB',
    statusBar: {
      style: 'dark-content',
      background: '#FFFFFF',
    },
  },
};

export const darkTheme: AppTheme = {
  name: 'dark',
  colors: {
    ...shared,
    background: '#0E1116',
    surface: '#1A1E24',
    card: '#1F242C',
    border: 'rgba(255,255,255,0.12)',
    text: '#F2F4F7',
    textSecondary: '#C8CDD7',
    muted: '#8F95A3',
    statusBar: {
      style: 'light-content',
      background: '#0E1116',
    },
  },
};

export const themes: Record<ThemeName, AppTheme> = {
  light: lightTheme,
  dark: darkTheme,
};


