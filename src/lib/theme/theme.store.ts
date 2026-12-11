import { create } from 'zustand';

import { DEFAULT_THEME_MODE, THEMES } from '@/lib/theme/palettes';
import { readStoredThemeMode, saveStoredThemeMode } from '@/lib/theme/theme.storage';
import type { ThemeColors, ThemeMode } from '@/lib/theme/palettes';

interface ThemeState {
  mode: ThemeMode;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: DEFAULT_THEME_MODE,
  isHydrated: false,

  hydrate: async () => {
    const mode = await readStoredThemeMode().catch(() => DEFAULT_THEME_MODE);
    set({ mode, isHydrated: true });
  },

  setMode: (mode) => {
    set({ mode });
    void saveStoredThemeMode(mode).catch(() => undefined);
  },
}));

export function useThemeColors(): ThemeColors {
  return useThemeStore((state) => THEMES[state.mode]);
}
