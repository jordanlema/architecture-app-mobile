import { create } from 'zustand';

import { DEFAULT_THEME_MODE, THEMES } from '@/lib/theme/palettes';
import { readStoredFontScale, readStoredThemeMode, saveStoredFontScale, saveStoredThemeMode } from '@/lib/theme/theme.storage';
import type { FontScale } from '@/lib/theme/theme.storage';
import type { ThemeColors, ThemeMode } from '@/lib/theme/palettes';

interface ThemeState {
  mode: ThemeMode;
  fontScale: FontScale;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setMode: (mode: ThemeMode) => void;
  setFontScale: (scale: FontScale) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: DEFAULT_THEME_MODE,
  fontScale: 'normal',
  isHydrated: false,

  hydrate: async () => {
    const [mode, fontScale] = await Promise.all([
      readStoredThemeMode().catch(() => DEFAULT_THEME_MODE),
      readStoredFontScale().catch(() => 'normal' as const),
    ]);
    set({ mode, fontScale, isHydrated: true });
  },

  setMode: (mode) => {
    set({ mode });
    void saveStoredThemeMode(mode).catch(() => undefined);
  },
  setFontScale: (fontScale) => {
    set({ fontScale });
    void saveStoredFontScale(fontScale).catch(() => undefined);
  },
}));

export function useThemeColors(): ThemeColors {
  return useThemeStore((state) => THEMES[state.mode]);
}
