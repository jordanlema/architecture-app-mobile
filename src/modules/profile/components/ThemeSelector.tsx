import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles, useThemeStore } from '@/lib/theme';
import type { ThemeColors, ThemeMode } from '@/lib/theme';

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Claro' },
  { mode: 'dark', label: 'Oscuro' },
  { mode: 'highContrast', label: 'Alto contraste' },
];

export function ThemeSelector() {
  const styles = useThemedStyles(createStyles);
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Apariencia</Text>
      <View style={styles.options}>
        {THEME_OPTIONS.map((option) => {
          const isActive = option.mode === mode;
          return (
            <Pressable
              key={option.mode}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => setMode(option.mode)}
              style={[styles.option, isActive && styles.optionActive]}
            >
              <Text style={[styles.optionLabel, isActive && styles.optionLabelActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.sm },
    label: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
    options: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
    option: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    optionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    optionLabel: { color: colors.muted, fontSize: fontSize.label },
    optionLabelActive: { color: colors.onPrimary, fontWeight: '600' },
  });
}
