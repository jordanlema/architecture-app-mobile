import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface SummarySectionProps {
  title: string;
  children: ReactNode;
}

export function SummarySection({ title, children }: SummarySectionProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { gap: spacing.md },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
  });
}
