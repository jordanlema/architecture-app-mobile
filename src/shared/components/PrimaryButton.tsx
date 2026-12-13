import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface PrimaryButtonProps {
  label: string;
  isLoading: boolean;
  onPress: () => void;
}

export function PrimaryButton({ label, isLoading, onPress }: PrimaryButtonProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isLoading, busy: isLoading }}
      disabled={isLoading}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, isLoading && styles.loading]}
    >
      {isLoading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    button: { minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primary },
    label: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '700', letterSpacing: 0.3, textTransform: 'uppercase' },
    pressed: { opacity: 0.82 },
    loading: { opacity: 0.72 },
  });
}
