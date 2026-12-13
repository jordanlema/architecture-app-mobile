import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles, useThemeStore } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { FontScale } from '@/lib/theme/theme.storage';

const FONT_SCALE_OPTIONS: { value: FontScale; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Grande' },
];

export function AccessibilitySettings() {
  const styles = useThemedStyles(createStyles);
  const fontScale = useThemeStore((state) => state.fontScale);
  const setFontScale = useThemeStore((state) => state.setFontScale);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Accesibilidad</Text>
      <Text style={styles.description}>Ajusta el tamaño del texto y el contraste para facilitar la lectura.</Text>
      <Text style={styles.label}>Tamaño del texto</Text>
      <View style={styles.options}>
        {FONT_SCALE_OPTIONS.map((option) => {
          const isSelected = fontScale === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setFontScale(option.value)}
              style={[styles.option, isSelected && styles.selected]}
            >
              <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>{option.label}</Text>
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
    title: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
    description: { color: colors.muted, fontSize: fontSize.caption },
    label: { color: colors.text, fontSize: fontSize.caption, fontWeight: '500' },
    options: { flexDirection: 'row', gap: spacing.sm },
    option: { minHeight: 44, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    selected: { backgroundColor: colors.primary, borderColor: colors.primary },
    optionLabel: { color: colors.muted, fontSize: fontSize.label },
    selectedLabel: { color: colors.onPrimary, fontWeight: '600' },
  });
}
