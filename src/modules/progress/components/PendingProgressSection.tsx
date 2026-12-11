import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { PendingProgressCard } from '@/modules/progress/components/PendingProgressCard';
import { confirmDestructive } from '@/shared/utils/confirm-destructive';
import type { PendingProgress } from '@/modules/progress/interfaces/pending-progress.interface';

interface PendingProgressSectionProps {
  entries: PendingProgress[];
  onDiscard: (id: string) => void;
}

// Avances guardados en el teléfono que todavía no están en el servidor.
export function PendingProgressSection({ entries, onDiscard }: PendingProgressSectionProps) {
  const styles = useThemedStyles(createStyles);

  if (entries.length === 0) return null;

  const confirmDiscard = (id: string) =>
    confirmDestructive({
      title: 'Descartar avance',
      message: 'El avance y sus fotos se borrarán del teléfono. ¿Continuar?',
      confirmLabel: 'Descartar',
      onConfirm: () => onDiscard(id),
    });

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Pendientes de envío ({entries.length})</Text>
      {entries.map((entry) => (
        <PendingProgressCard key={entry.id} entry={entry} onDiscard={confirmDiscard} />
      ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm, marginBottom: spacing.md },
    title: { fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text },
  });
}
