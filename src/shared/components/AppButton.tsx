import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, hitSlop, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  isLoading?: boolean;
  disabled?: boolean;
}

const MIN_HEIGHT = 44;

export function AppButton({ label, onPress, variant = 'primary', isLoading = false, disabled = false }: AppButtonProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();

  const isDisabled = disabled || isLoading;

  // Spinner color matches the label color of the active variant.
  const spinnerColor = variant === 'primary' ? colors.onPrimary : VARIANT_TEXT_COLOR[variant](colors);

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      hitSlop={hitSlop}
      style={({ pressed }) => [
        styles.base,
        VARIANT_CONTAINER_STYLES[variant](styles),
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {isLoading
        ? <ActivityIndicator color={spinnerColor} />
        : <Text style={[styles.label, VARIANT_LABEL_STYLES[variant](styles)]}>{label}</Text>}
    </Pressable>
  );
}

// Maps per variant: avoid chains of if/else and make adding new variants straightforward.
const VARIANT_CONTAINER_STYLES: Record<AppButtonVariant, (s: ReturnType<typeof createStyles>) => object> = {
  primary: (s) => s.containerPrimary,
  secondary: (s) => s.containerSecondary,
  danger: (s) => s.containerDanger,
};

const VARIANT_LABEL_STYLES: Record<AppButtonVariant, (s: ReturnType<typeof createStyles>) => object> = {
  primary: (s) => s.labelPrimary,
  secondary: (s) => s.labelSecondary,
  danger: (s) => s.labelDanger,
};

const VARIANT_TEXT_COLOR: Record<Exclude<AppButtonVariant, 'primary'>, (c: ThemeColors) => string> = {
  secondary: (c) => c.primary,
  danger: (c) => c.danger,
};

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    base: {
      minHeight: MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: spacing.sm,
    },
    containerPrimary: {
      backgroundColor: colors.primary,
    },
    containerSecondary: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.primary,
    },
    containerDanger: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.danger,
    },
    label: {
      fontSize: fontSize.body,
      fontWeight: '600',
    },
    labelPrimary: { color: colors.onPrimary },
    labelSecondary: { color: colors.primary },
    labelDanger: { color: colors.danger },
    disabled: { opacity: 0.5 },
    pressed: { opacity: 0.75 },
  });
}
