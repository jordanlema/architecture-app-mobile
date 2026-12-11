import { StyleSheet, Text, View } from 'react-native';
import Toast from 'react-native-toast-message';

import { logout } from '@/lib/session';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProfileDetails } from '@/modules/profile/components/ProfileDetails';
import { ThemeSelector } from '@/modules/profile/components/ThemeSelector';
import { useProfile } from '@/modules/profile/hooks/useProfile';
import { usePendingProgress } from '@/modules/progress/hooks/queries/usePendingProgress';
import { AppButton } from '@/shared/components/AppButton';
import { Screen } from '@/shared/components/Screen';
import { confirmDestructive } from '@/shared/utils/confirm-destructive';

export function ProfileScreen() {
  const styles = useThemedStyles(createStyles);
  const { fullName, email, roleLabels } = useProfile();
  const { data: pendingCount = 0 } = usePendingProgress((entries) => entries.length);

  const signOut = () => {
    logout().catch(() => Toast.show({ type: 'error', text1: 'No se pudieron borrar los datos guardados en el teléfono.' }));
  };

  // Los avances sin enviar no se borran: se envían cuando esta misma cuenta vuelva a entrar.
  const confirmLogout = () => {
    if (pendingCount === 0) {
      signOut();
      return;
    }
    confirmDestructive({
      title: 'Avances sin enviar',
      message: `Tienes ${pendingCount} avance(s) guardados en el teléfono. Se enviarán cuando vuelvas a iniciar sesión con esta cuenta.`,
      confirmLabel: 'Cerrar sesión',
      onConfirm: signOut,
    });
  };

  return (
    <Screen variant="padded">
      <View style={styles.content}>
        <Text style={styles.title}>Perfil</Text>
        <ProfileDetails fullName={fullName} email={email} roleLabels={roleLabels} />
        <ThemeSelector />
        <AppButton label="Cerrar sesión" variant="danger" onPress={confirmLogout} />
      </View>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: { flex: 1, gap: spacing.lg },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
  });
}
