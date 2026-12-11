import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, hitSlop, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface BackButtonProps {
  onPress: () => void;
}

export function BackButton({ onPress }: BackButtonProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable onPress={onPress} hitSlop={hitSlop} accessibilityRole="button" accessibilityLabel="Volver">
      <Text style={styles.icon}>‹</Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    icon: { fontSize: fontSize.title * 1.5, lineHeight: fontSize.title * 1.3, color: colors.primary },
  });
}
