import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { useMfaSettingsMutations } from '@/modules/auth/hooks/mutations/useMfaSettingsMutations';
import { useMfaStatus } from '@/modules/auth/hooks/queries/useMfaStatus';
import { disableMfaSchema, enableMfaSchema } from '@/modules/auth/schemas/mfa-settings.schema';
import { TextField } from '@/shared/components/TextField';

export function MfaSettingsSection() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const status = useMfaStatus();
  const mutations = useMfaSettingsMutations();
  const [setup, setSetup] = useState<{ secret: string; otpauthUri: string }>();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  const enable = () => {
    const input = enableMfaSchema.safeParse({ code });
    if (!input.success) return setError(input.error.issues[0]?.message);
    setError(undefined);
    mutations.enable.mutate(input.data, { onSuccess: () => { setSetup(undefined); setCode(''); } });
  };
  const disable = () => {
    const input = disableMfaSchema.safeParse({ password, code });
    if (!input.success) return setError(input.error.issues[0]?.message);
    setError(undefined);
    mutations.disable.mutate(input.data, { onSuccess: () => { setPassword(''); setCode(''); } });
  };

  if (status.isLoading) return <ActivityIndicator color={colors.primary} />;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Autenticación multifactor</Text>
      {status.isError ? (
        <Pressable accessibilityRole="button" onPress={() => void status.refetch()}>
          <Text style={styles.error}>No se pudo consultar el estado de MFA. Toca para reintentar.</Text>
        </Pressable>
      ) : (
        <>
          <Text style={styles.description}>{status.data ? 'MFA está activada para tu cuenta.' : 'Protege tu cuenta con un código de una aplicación autenticadora.'}</Text>
          {status.data ? (
            <View style={styles.form}>
              <TextField label="Contraseña actual" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
              <TextField label="Código de autenticación" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} />
              {error && <Text style={styles.error}>{error}</Text>}
              {mutations.disable.isPending ? <ActivityIndicator color={colors.primary} /> : (
                <ActionButton label="Desactivar MFA" onPress={disable} variant="danger" />
              )}
            </View>
          ) : (
            <View style={styles.form}>
              {!setup ? (
                mutations.setup.isPending ? <ActivityIndicator color={colors.primary} /> : (
                  <ActionButton label="Configurar MFA" onPress={() => mutations.setup.mutate(undefined, { onSuccess: setSetup })} />
                )
              ) : (
                <>
                  <Text style={styles.instructions}>Agrega esta clave en tu aplicación autenticadora y luego confirma con el código de 6 dígitos.</Text>
                  <Text selectable style={styles.secret}>{setup.secret}</Text>
                  <Text selectable style={styles.uri}>{setup.otpauthUri}</Text>
                  <TextField label="Código de autenticación" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} />
                  {error && <Text style={styles.error}>{error}</Text>}
                  {mutations.enable.isPending ? <ActivityIndicator color={colors.primary} /> : (
                    <ActionButton label="Activar MFA" onPress={enable} />
                  )}
                </>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}

function ActionButton({ label, onPress, variant = 'primary' }: { label: string; onPress: () => void; variant?: 'primary' | 'danger' }) {
  const styles = useThemedStyles(createStyles);
  const isDanger = variant === 'danger';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, isDanger && styles.dangerButton]}>
      <Text style={[styles.buttonLabel, isDanger && styles.dangerLabel]}>{label}</Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.sm },
    title: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
    description: { color: colors.muted, fontSize: fontSize.caption },
    form: { gap: spacing.sm },
    instructions: { color: colors.text, fontSize: fontSize.caption },
    secret: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primarySurface, color: colors.text, fontSize: fontSize.body, fontWeight: '700' },
    uri: { color: colors.muted, fontSize: fontSize.caption },
    error: { color: colors.danger, fontSize: fontSize.caption },
    button: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.primary },
    buttonLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    dangerButton: { backgroundColor: colors.errorBackground },
    dangerLabel: { color: colors.errorText },
  });
}
