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
};

export function TextField({ label, error, secureTextEntry = false, ...inputProps }: TextFieldProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, error ? styles.inputError : undefined]}>
        <TextInput
          {...inputProps}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityHint={isPasswordVisible ? 'Oculta el texto de la contraseña' : 'Muestra el texto de la contraseña'}
            hitSlop={hitSlop}
            onPress={() => setIsPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}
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
    inputError: { borderColor: colors.danger },
    visibilityButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
