import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDateTime, formatQuantity } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { PendingProgress } from '@/modules/progress/interfaces/pending-progress.interface';

interface PendingProgressCardProps {
  entry: PendingProgress;
  onDiscard: (id: string) => void;
}

export function PendingProgressCard({ entry, onDiscard }: PendingProgressCardProps) {
  const styles = useThemedStyles(createStyles);
  const isFailed = entry.status === 'failed';

  return (
    <View style={[styles.card, isFailed && styles.failedCard]}>
      <Text style={styles.title}>{entry.itemLabel}</Text>
      <Text style={styles.body}>Cantidad: {formatQuantity(entry.payload.quantity)}</Text>
      <Text style={styles.caption}>{formatDateTime(entry.payload.recordedAt)}</Text>
      {isFailed ? (
        <>
          <Text style={styles.error}>No se pudo registrar: {entry.errorMessage}</Text>
          <Pressable onPress={() => onDiscard(entry.id)} accessibilityRole="button" style={styles.discardButton}>
            <Text style={styles.discardLabel}>Descartar</Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.caption}>Esperando conexión para enviarse.</Text>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.muted,
      borderRadius: radius.lg,
      gap: spacing.xs,
      backgroundColor: colors.surface,
    },
    failedCard: { borderStyle: 'solid', borderColor: colors.danger, backgroundColor: colors.errorBackground },
    title: { fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    error: { color: colors.errorText },
    discardButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.errorBackground },
    discardLabel: { color: colors.errorText, fontSize: fontSize.label, fontWeight: '600' },
  });
}
