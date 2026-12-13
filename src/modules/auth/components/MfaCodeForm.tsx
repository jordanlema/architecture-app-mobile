import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';

import { spacing } from '@/lib/theme';
import { mfaCodeSchema } from '@/modules/auth/schemas/mfa-code.schema';
import type { MfaCodeForm as MfaCodeFormValues, MfaCodePayload } from '@/modules/auth/schemas/mfa-code.schema';
import { FormTextField } from '@/shared/components/FormTextField';

interface MfaCodeFormProps {
  isSubmitting: boolean;
  onSubmit: (payload: MfaCodePayload) => void;
}

export function MfaCodeForm({ isSubmitting, onSubmit }: MfaCodeFormProps) {
  const { control, handleSubmit } = useForm<MfaCodeFormValues, unknown, MfaCodePayload>({
    resolver: zodResolver(mfaCodeSchema),
    defaultValues: { code: '' },
  });
  return (
    <View style={styles.form}>
      <Text>Ingresa el código de tu aplicación de autenticación.</Text>
      <FormTextField
        control={control}
        name="code"
        label="Código de autenticación"
        keyboardType="number-pad"
        maxLength={6}
        autoCapitalize="none"
      />
      {isSubmitting ? <ActivityIndicator /> : <Button title="Verificar" onPress={() => void handleSubmit(onSubmit)()} />}
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.md } });
