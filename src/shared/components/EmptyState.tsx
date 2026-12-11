import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface EmptyStateProps {
  message: string;
}

// Centered muted message for empty lists and screens with no data yet.
export function EmptyState({ message }: EmptyStateProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { paddingVertical: spacing.xxl, alignItems: 'center' },
    message: { color: colors.muted, fontSize: fontSize.body, textAlign: 'center' },
  });
}
