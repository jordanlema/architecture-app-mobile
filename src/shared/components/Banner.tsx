import { StyleSheet, Text } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

export type BannerTone = 'warning' | 'error' | 'info';

interface BannerProps {
  tone: BannerTone;
  message: string;
}

type ToneStyle = { backgroundColor: string; color: string };

// Returns background and text colors for each tone from the active theme.
function toneStyles(colors: ThemeColors): Record<BannerTone, ToneStyle> {
  return {
    warning: { backgroundColor: colors.warningBackground, color: colors.warningText },
    error:   { backgroundColor: colors.errorBackground,   color: colors.errorText },
    info:    { backgroundColor: colors.surface,            color: colors.muted },
  };
}

export function Banner({ tone, message }: BannerProps) {
  const styles = useThemedStyles(createStyles);
  const tones = useThemedStyles((colors) => toneStyles(colors));
  const { backgroundColor, color } = tones[tone];

  return (
    <Text style={[styles.base, { backgroundColor, color }]}>{message}</Text>
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    base: {
      padding: spacing.md,
      borderRadius: radius.md,
      fontSize: fontSize.body,
    },
  });
}
