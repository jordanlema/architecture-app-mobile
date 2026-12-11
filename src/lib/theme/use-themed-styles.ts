import { useMemo } from 'react';

import type { ThemeColors } from '@/lib/theme/palettes';
import { useThemeColors } from '@/lib/theme/theme.store';

export function useThemedStyles<T>(factory: (colors: ThemeColors) => T): T {
  const colors = useThemeColors();
  return useMemo(() => factory(colors), [colors, factory]);
}
