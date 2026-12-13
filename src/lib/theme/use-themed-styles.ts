import { useMemo } from 'react';

import type { ThemeColors } from '@/lib/theme/palettes';
import { useThemeColors, useThemeStore } from '@/lib/theme/theme.store';

export function useThemedStyles<T>(factory: (colors: ThemeColors, fontScale: 'normal' | 'large') => T): T {
  const colors = useThemeColors();
  const fontScale = useThemeStore((state) => state.fontScale);
  return useMemo(() => factory(colors, fontScale), [colors, factory, fontScale]);
}
