import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { SymbolView } from 'expo-symbols';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import { MfaCodeForm } from '@/modules/auth/components/MfaCodeForm';
import { useLogin } from '@/modules/auth/hooks/mutations/useLogin';
import { useVerifyMfa } from '@/modules/auth/hooks/mutations/useVerifyMfa';
import type { MfaCodePayload } from '@/modules/auth/schemas/mfa-code.schema';

const LOGIN_TITLE_SCALE = 1.35;
const BRAND_ICON_SIZE = 30;

export function LoginScreen() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const login = useLogin();
  const verifyMfa = useVerifyMfa();
  const submitCode = ({ code }: MfaCodePayload) => {
    if (challengeToken) verifyMfa.mutate({ challengeToken, code });
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <SymbolView name={{ ios: 'building.2.fill', android: 'apartment', web: 'apartment' }} tintColor={colors.onPrimary} size={BRAND_ICON_SIZE} />
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>ARSIDEN</Text>
            <Text style={styles.brandCaption}>Gestión y control de obras</Text>
          </View>
        </View>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>{challengeToken ? 'VERIFICACIÓN DE SEGURIDAD' : 'BIENVENIDO'}</Text>
          <Text style={styles.title}>{challengeToken ? 'Verificar identidad' : 'Iniciar sesión'}</Text>
          <Text style={styles.subtitle}>
            {challengeToken ? 'Ingresa el código de tu aplicación autenticadora.' : 'Ingresa a tu espacio de trabajo y continúa con tu obra.'}
          </Text>
        </View>
        <View style={styles.formCard}>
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
        </View>
        {challengeToken && (
          <Pressable accessibilityRole="button" onPress={() => setChallengeToken(null)} style={styles.backButton}>
            <Text style={styles.back}>Volver al inicio de sesión</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.xxl },
    content: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: spacing.xxl },
    brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    brandMark: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: colors.primary },
    brandCopy: { gap: spacing.xs },
    brandName: { color: colors.primary, fontSize: fontSize.section, fontWeight: '700', letterSpacing: 1.5 },
    brandCaption: { color: colors.muted, fontSize: fontSize.body },
    heading: { gap: spacing.sm, marginTop: spacing.md },
    eyebrow: { color: colors.muted, fontSize: fontSize.body, fontWeight: '600', letterSpacing: 1 },
    title: { fontSize: fontSize.title * LOGIN_TITLE_SCALE, fontWeight: '700', color: colors.text },
    subtitle: { color: colors.muted, fontSize: fontSize.bodyLg, lineHeight: 26 },
    formCard: { gap: spacing.md, padding: spacing.xl, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface },
    error: { color: colors.danger, fontSize: fontSize.caption, paddingTop: spacing.xs },
    backButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    back: { color: colors.primary, fontSize: fontSize.label, fontWeight: '600' },
  });
}
