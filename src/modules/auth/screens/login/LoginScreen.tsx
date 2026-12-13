import { StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import { MfaCodeForm } from '@/modules/auth/components/MfaCodeForm';
import { useLogin } from '@/modules/auth/hooks/mutations/useLogin';
import { useVerifyMfa } from '@/modules/auth/hooks/mutations/useVerifyMfa';
import type { MfaCodePayload } from '@/modules/auth/schemas/mfa-code.schema';

export function LoginScreen() {
  const styles = useThemedStyles(createStyles);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const login = useLogin();
  const verifyMfa = useVerifyMfa();
  const submitCode = ({ code }: MfaCodePayload) => {
    if (challengeToken) verifyMfa.mutate({ challengeToken, code });
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{challengeToken ? 'Verificar identidad' : 'Iniciar sesión'}</Text>
      {challengeToken ? (
        <MfaCodeForm isSubmitting={verifyMfa.isPending} onSubmit={submitCode} />
      ) : (
        <LoginForm
          isSubmitting={login.isPending}
          onSubmit={(payload) => login.mutate(payload, {
            onSuccess: (result) => {
              if (result.kind === 'mfa') setChallengeToken(result.challengeToken);
            },
          })}
        />
      )}
      {(login.error || verifyMfa.error) && (
        <Text style={styles.error}>{(verifyMfa.error ?? login.error)?.message}</Text>
      )}
      {challengeToken && (
        <Text accessibilityRole="button" onPress={() => setChallengeToken(null)} style={styles.back}>
          Volver al inicio de sesión
        </Text>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
    error: { color: colors.danger },
    back: { color: colors.primary, textAlign: 'center' },
  });
}
