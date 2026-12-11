import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface CardProps {
  children: ReactNode;
}

// Presentational container: themed border, background and padding.
// Replaces the repeated { borderWidth: 1, borderColor: colors.border, borderRadius, backgroundColor: colors.surface } pattern.
export function Card({ children }: CardProps) {
  const styles = useThemedStyles(createStyles);
  return <View style={styles.card}>{children}</View>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
  });
}
