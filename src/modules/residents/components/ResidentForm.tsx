import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { createResidentSchema } from '@/modules/residents/schemas/create-resident.schema';
import { FormTextField } from '@/shared/components/FormTextField';
import type { CreateResidentForm, CreateResidentPayload } from '@/modules/residents/schemas/create-resident.schema';

interface ResidentFormProps {
  isSaving: boolean;
  onSubmit: (payload: CreateResidentPayload) => void;
}

const FIELDS: {
  name: keyof CreateResidentForm;
  label: string;
  inputProps: Pick<TextInputProps, 'keyboardType' | 'autoCapitalize' | 'secureTextEntry'>;
}[] = [
  { name: 'fullName', label: 'Nombre completo', inputProps: { autoCapitalize: 'words' } },
  { name: 'email', label: 'Correo', inputProps: { keyboardType: 'email-address', autoCapitalize: 'none' } },
  { name: 'password', label: 'Contraseña inicial', inputProps: { secureTextEntry: true, autoCapitalize: 'none' } },
];

export function ResidentForm({ isSaving, onSubmit }: ResidentFormProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { control, handleSubmit } = useForm<CreateResidentForm, unknown, CreateResidentPayload>({
    resolver: zodResolver(createResidentSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  });

  return (
    <View style={styles.form}>
      {FIELDS.map(({ name, label, inputProps }) => (
        <FormTextField key={name} control={control} name={name} label={label} {...inputProps} />
      ))}
      {isSaving ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.submit, pressed && styles.pressed]}
        >
          <Text style={styles.submitLabel}>Crear residente</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.md },
    submit: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    submitLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    pressed: { opacity: 0.86 },
  });
}
