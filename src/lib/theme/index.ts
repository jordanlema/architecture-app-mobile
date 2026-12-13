import { useThemeStore } from '@/lib/theme/theme.store';

export { useThemeColors, useThemeStore } from '@/lib/theme/theme.store';
export { useThemedStyles } from '@/lib/theme/use-themed-styles';
export { THEMES, THEME_MODE_ORDER, DEFAULT_THEME_MODE } from '@/lib/theme/palettes';
export type { ThemeColors, ThemeMode } from '@/lib/theme/palettes';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 32,
  xxxl: 48,
  screenTop: 60,
} as const;

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
} as const;

const BASE_FONT_SIZE = { caption: 12, body: 14, bodyLg: 15, label: 13, section: 18, title: 22 } as const;
const FONT_SCALE_FACTOR = 1.2;

function scaledFontSize(value: number): number {
  const scale = useThemeStore.getState().fontScale === 'large' ? FONT_SCALE_FACTOR : 1;
  return Math.round(value * scale);
}

export const fontSize = {
  get caption() { return scaledFontSize(BASE_FONT_SIZE.caption); },
  get body() { return scaledFontSize(BASE_FONT_SIZE.body); },
  get bodyLg() { return scaledFontSize(BASE_FONT_SIZE.bodyLg); },
  get label() { return scaledFontSize(BASE_FONT_SIZE.label); },
  get section() { return scaledFontSize(BASE_FONT_SIZE.section); },
  get title() { return scaledFontSize(BASE_FONT_SIZE.title); },
};

export const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 } as const;
