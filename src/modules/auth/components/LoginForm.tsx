import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/lib/theme';
import { loginFormSchema } from '@/modules/auth/schemas/login.schema';
import { FormTextField } from '@/shared/components/FormTextField';
import type { LoginForm as LoginFormValues, LoginPayload } from '@/modules/auth/schemas/login.schema';
import { PrimaryButton } from '@/shared/components/PrimaryButton';

interface LoginFormProps {
  isSubmitting: boolean;
  onSubmit: (payload: LoginPayload) => void;
}

export function LoginForm({ isSubmitting, onSubmit }: LoginFormProps) {
  const { control, handleSubmit } = useForm<LoginFormValues, unknown, LoginPayload>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <View style={styles.form}>
      <FormTextField control={control} name="email" label="Correo" keyboardType="email-address" autoCapitalize="none" size="large" />
      <FormTextField control={control} name="password" label="Contraseña" secureTextEntry autoCapitalize="none" size="large" />
      <PrimaryButton label="Iniciar sesión" isLoading={isSubmitting} onPress={() => void handleSubmit(onSubmit)()} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});
