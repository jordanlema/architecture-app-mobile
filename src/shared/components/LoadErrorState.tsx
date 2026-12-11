import { Button, StyleSheet, Text, View } from 'react-native';

import { useIsOnline } from '@/lib/query/useIsOnline';
import { spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { OFFLINE_MESSAGES } from '@/shared/constants/offline.constants';

interface LoadErrorStateProps {
  message: string;
  onRetry: () => void;
  onBack?: () => void;
}

// Sin internet no se ofrece "Reintentar": la consulta se repite sola al volver la conexión.
export function LoadErrorState({ message, onRetry, onBack }: LoadErrorStateProps) {
  const isOnline = useIsOnline();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <Text style={styles.message}>{isOnline ? message : OFFLINE_MESSAGES.required}</Text>
      {isOnline && <Button title="Reintentar" onPress={onRetry} color={colors.primary} />}
      {onBack && <Button title="Volver" onPress={onBack} color={colors.primary} />}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.sm },
    message: { color: colors.text },
  });
}
