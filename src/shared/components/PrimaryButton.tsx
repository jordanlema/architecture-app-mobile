import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface PrimaryButtonProps {
  label: string;
  isLoading: boolean;
  onPress: () => void;
  size?: 'regular' | 'large';
}

export function PrimaryButton({ label, isLoading, onPress, size = 'regular' }: PrimaryButtonProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isLoading, busy: isLoading }}
      disabled={isLoading}
      onPress={onPress}
      style={({ pressed }) => [styles.button, size === 'large' && styles.largeButton, pressed && styles.pressed, isLoading && styles.loading]}
    >
      {isLoading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={[styles.label, size === 'large' && styles.largeLabel]}>{label}</Text>}
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    button: { minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primary },
    largeButton: { minHeight: 60, borderRadius: radius.lg },
    label: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '700', letterSpacing: 0.3, textTransform: 'uppercase' },
    largeLabel: { fontSize: fontSize.bodyLg, letterSpacing: 0.5 },
    pressed: { opacity: 0.82 },
    loading: { opacity: 0.72 },
  });
}
