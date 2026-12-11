import { StyleSheet, Text } from 'react-native';

import { useIsOnline } from '@/lib/query/useIsOnline';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { OFFLINE_MESSAGES } from '@/shared/constants/offline.constants';

interface SavedDataNoticeProps {
  error: Error | null;
}

// Avisa cuando la pantalla muestra datos anteriores: por falta de conexión o porque la actualización falló.
export function SavedDataNotice({ error }: SavedDataNoticeProps) {
  const isOnline = useIsOnline();
  const styles = useThemedStyles(createStyles);

  if (!isOnline) return <Text style={[styles.notice, styles.offline]}>{OFFLINE_MESSAGES.showingSavedData}</Text>;
  if (error) return <Text style={styles.notice}>{OFFLINE_MESSAGES.refreshFailed}</Text>;
  return null;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    notice: { color: colors.muted, fontSize: fontSize.caption },
    offline: {
      backgroundColor: colors.warningBackground,
      color: colors.warningText,
      padding: spacing.sm,
      borderRadius: radius.sm,
    },
  });
}
