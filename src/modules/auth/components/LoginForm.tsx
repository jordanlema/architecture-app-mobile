import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { loginFormSchema } from '@/modules/auth/schemas/login.schema';
import { AppButton } from '@/shared/components/AppButton';
import { FormTextField } from '@/shared/components/FormTextField';
import type { LoginForm as LoginFormValues, LoginPayload } from '@/modules/auth/schemas/login.schema';

interface LoginFormProps {
  isSubmitting: boolean;
  onSubmit: (payload: LoginPayload) => void;
}

export function LoginForm({ isSubmitting, onSubmit }: LoginFormProps) {
  const styles = useThemedStyles(createStyles);
  const { control, handleSubmit } = useForm<LoginFormValues, unknown, LoginPayload>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <View style={styles.form}>
      <FormTextField control={control} name="email" label="Correo" keyboardType="email-address" autoCapitalize="none" />
      <FormTextField control={control} name="password" label="Contraseña" secureTextEntry autoCapitalize="none" />
      <AppButton
        label="Entrar"
        onPress={() => void handleSubmit(onSubmit)()}
        isLoading={isSubmitting}
      />
    </View>
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.md },
  });
}
