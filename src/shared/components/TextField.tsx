import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

export type TextFieldProps = Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'onBlur' | 'placeholder' | 'keyboardType' | 'autoCapitalize' | 'multiline' | 'secureTextEntry' | 'maxLength'
> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        placeholderTextColor={colors.muted}
        style={[styles.input, error ? styles.inputError : undefined]}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    field: { gap: spacing.xs },
    label: { color: colors.text, fontSize: fontSize.caption, fontWeight: '500' },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      padding: spacing.md,
      minHeight: 48,
      color: colors.text,
      backgroundColor: colors.surface,
    },
    inputError: { borderColor: colors.danger },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
