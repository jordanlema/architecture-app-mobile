import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import { useLogin } from '@/modules/auth/hooks/mutations/useLogin';

export function LoginScreen() {
  const styles = useThemedStyles(createStyles);
  const { mutate, isPending, error } = useLogin();

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Iniciar sesión</Text>
      <LoginForm isSubmitting={isPending} onSubmit={(payload) => mutate(payload)} />
      {error && <Text style={styles.error}>{error.message}</Text>}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
    error: { color: colors.danger },
  });
}
