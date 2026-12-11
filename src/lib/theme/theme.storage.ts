import * as SecureStore from 'expo-secure-store';

import { DEFAULT_THEME_MODE, THEME_MODE_ORDER } from '@/lib/theme/palettes';
import type { ThemeMode } from '@/lib/theme/palettes';

const THEME_MODE_KEY = 'theme_mode';

function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === 'string' && THEME_MODE_ORDER.includes(value as ThemeMode);
}

export async function readStoredThemeMode(): Promise<ThemeMode> {
  const stored = await SecureStore.getItemAsync(THEME_MODE_KEY);
  if (!stored) return DEFAULT_THEME_MODE;
  return isThemeMode(stored) ? stored : DEFAULT_THEME_MODE;
}

export function saveStoredThemeMode(mode: ThemeMode): Promise<void> {
  return SecureStore.setItemAsync(THEME_MODE_KEY, mode);
}
