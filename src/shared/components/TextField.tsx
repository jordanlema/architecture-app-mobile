import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { fontSize, hitSlop, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

export type TextFieldProps = Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'onBlur' | 'placeholder' | 'keyboardType' | 'autoCapitalize' | 'multiline' | 'secureTextEntry' | 'maxLength'
> & {
  label: string;
  error?: string;
  size?: 'regular' | 'large';
};

export function TextField({ label, error, secureTextEntry = false, size = 'regular', ...inputProps }: TextFieldProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={[styles.label, size === 'large' && styles.largeLabel]}>{label}</Text>
      <View style={[styles.inputWrapper, size === 'large' && styles.largeInputWrapper, error ? styles.inputError : undefined]}>
        <TextInput
          {...inputProps}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          placeholderTextColor={colors.muted}
          style={[styles.input, size === 'large' && styles.largeInput]}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityHint={isPasswordVisible ? 'Oculta el texto de la contraseña' : 'Muestra el texto de la contraseña'}
            hitSlop={hitSlop}
            onPress={() => setIsPasswordVisible((visible) => !visible)}
            style={[styles.visibilityButton, size === 'large' && styles.largeVisibilityButton]}
          >
            <SymbolView
              name={isPasswordVisible
                ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' }
                : { ios: 'eye', android: 'visibility', web: 'visibility' }}
              tintColor={colors.muted}
              size={20}
            />
          </Pressable>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    field: { gap: spacing.xs },
    label: { color: colors.text, fontSize: fontSize.caption, fontWeight: '500' },
    largeLabel: { fontSize: fontSize.bodyLg, fontWeight: '600' },
    inputWrapper: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    input: { flex: 1, minHeight: 50, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: colors.text, fontSize: fontSize.body },
    largeInputWrapper: { minHeight: 62 },
    largeInput: { minHeight: 60, paddingHorizontal: spacing.lg, fontSize: fontSize.bodyLg },
    inputError: { borderColor: colors.danger },
    visibilityButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    largeVisibilityButton: { width: 56, height: 56 },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
