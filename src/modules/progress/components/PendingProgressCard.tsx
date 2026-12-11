import { StyleSheet, Text, View } from 'react-native';

import { formatDateTime, formatQuantity } from '@/lib/format';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { PendingProgress } from '@/modules/progress/interfaces/pending-progress.interface';
import { AppButton } from '@/shared/components/AppButton';
import { Card } from '@/shared/components/Card';

interface PendingProgressCardProps {
  entry: PendingProgress;
  onDiscard: (id: string) => void;
}

export function PendingProgressCard({ entry, onDiscard }: PendingProgressCardProps) {
  const styles = useThemedStyles(createStyles);
  const isFailed = entry.status === 'failed';

  return (
    <Card>
      <View style={styles.content}>
        <Text style={styles.title}>{entry.itemLabel}</Text>
        <Text style={styles.body}>Cantidad: {formatQuantity(entry.payload.quantity)}</Text>
        <Text style={styles.caption}>{formatDateTime(entry.payload.recordedAt)}</Text>
        {isFailed ? (
          <>
            <Text style={styles.error}>No se pudo registrar: {entry.errorMessage}</Text>
            <AppButton label="Descartar" variant="danger" onPress={() => onDiscard(entry.id)} />
          </>
        ) : (
          <Text style={styles.caption}>Esperando conexión para enviarse.</Text>
        )}
      </View>
    </Card>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: { gap: spacing.xs },
    title: { fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    error: { color: colors.errorText },
  });
}
