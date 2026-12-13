export type ThemeMode = 'light' | 'dark' | 'highContrast';

export interface ThemeColors {
  primary: string;
  onPrimary: string;
  primarySurface: string;
  background: string;
  surface: string;
  text: string;
  danger: string;
  muted: string;
  border: string;
  track: string;
  progress: string;
  success: string;
  successSurface: string;
  warningBackground: string;
  warningText: string;
  errorBackground: string;
  errorText: string;
  backdrop: string;
}

export const lightColors: ThemeColors = {
  primary: '#183451',
  onPrimary: '#ffffff',
  primarySurface: '#edf3f8',
  background: '#f4f7fa',
  surface: '#ffffff',
  text: '#172b43',
  danger: '#c45543',
  muted: '#5d6f82',
  border: '#e4eaf0',
  track: '#e5ebf1',
  progress: '#5687da',
  success: '#159b74',
  successSurface: '#eaf6f1',
  warningBackground: '#fef3c7',
  warningText: '#92400e',
  errorBackground: '#fee2e2',
  errorText: '#991b1b',
  backdrop: '#000000',
};

export const darkColors: ThemeColors = {
  primary: '#60a5fa',
  onPrimary: '#0b1220',
  primarySurface: '#1d344d',
  background: '#0f172a',
  surface: '#1e293b',
  text: '#f8fafc',
  danger: '#f87171',
  muted: '#94a3b8',
  border: '#334155',
  track: '#334155',
  progress: '#60a5fa',
  success: '#4ade80',
  successSurface: '#16392f',
  warningBackground: '#422006',
  warningText: '#fde68a',
  errorBackground: '#450a0a',
  errorText: '#fecaca',
  backdrop: '#000000',
};

export const highContrastColors: ThemeColors = {
  primary: '#4d8dff',
  onPrimary: '#000000',
  primarySurface: '#001a33',
  background: '#000000',
  surface: '#000000',
  text: '#ffffff',
  danger: '#ff3b30',
  muted: '#f5f5f5',
  border: '#ffffff',
  track: '#333333',
  progress: '#4d8dff',
  success: '#00e676',
  successSurface: '#00331c',
  warningBackground: '#3d2a00',
  warningText: '#ffd60a',
  errorBackground: '#3d0000',
  errorText: '#ffb4ab',
  backdrop: '#000000',
};

export const THEMES: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
  highContrast: highContrastColors,
};

export const THEME_MODE_ORDER: ThemeMode[] = ['light', 'dark', 'highContrast'];

export const DEFAULT_THEME_MODE: ThemeMode = 'light';
