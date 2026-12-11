export type ThemeMode = 'light' | 'dark' | 'highContrast';

export interface ThemeColors {
  primary: string;
  onPrimary: string;
  background: string;
  surface: string;
  text: string;
  danger: string;
  muted: string;
  border: string;
  track: string;
  success: string;
  warningBackground: string;
  warningText: string;
  errorBackground: string;
  errorText: string;
  backdrop: string;
}

export const lightColors: ThemeColors = {
  primary: '#2563eb',
  onPrimary: '#ffffff',
  background: '#ffffff',
  surface: '#ffffff',
  text: '#111827',
  danger: '#dc2626',
  muted: '#64748b',
  border: '#ddd',
  track: '#e2e8f0',
  success: '#16a34a',
  warningBackground: '#fef3c7',
  warningText: '#92400e',
  errorBackground: '#fee2e2',
  errorText: '#991b1b',
  backdrop: '#000000',
};

export const darkColors: ThemeColors = {
  primary: '#60a5fa',
  onPrimary: '#0b1220',
  background: '#0f172a',
  surface: '#1e293b',
  text: '#f8fafc',
  danger: '#f87171',
  muted: '#94a3b8',
  border: '#334155',
  track: '#334155',
  success: '#4ade80',
  warningBackground: '#422006',
  warningText: '#fde68a',
  errorBackground: '#450a0a',
  errorText: '#fecaca',
  backdrop: '#000000',
};

export const highContrastColors: ThemeColors = {
  primary: '#4d8dff',
  onPrimary: '#000000',
  background: '#000000',
  surface: '#000000',
  text: '#ffffff',
  danger: '#ff3b30',
  muted: '#f5f5f5',
  border: '#ffffff',
  track: '#333333',
  success: '#00e676',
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
