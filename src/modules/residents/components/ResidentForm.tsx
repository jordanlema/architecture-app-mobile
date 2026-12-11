import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { createResidentSchema } from '@/modules/residents/schemas/create-resident.schema';
import { AppButton } from '@/shared/components/AppButton';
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
      <AppButton label="Crear residente" isLoading={isSaving} onPress={() => void handleSubmit(onSubmit)()} />
    </View>
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.md },
  });
}
