import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useApiImageSource } from '@/lib/api/useApiImageSource';
import { formatDateTime, formatItemLabel, formatQuantity } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { PhotoThumbnails } from '@/modules/progress/components/PhotoThumbnails';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';

interface ProgressEntryCardProps {
  entry: ProgressEntry;
  onPress: (entryId: string) => void;
}

export function ProgressEntryCard({ entry, onPress }: ProgressEntryCardProps) {
  const styles = useThemedStyles(createStyles);
  const { budgetItem } = entry;
  const toSource = useApiImageSource();
  const hasLocation = entry.latitude !== null && entry.longitude !== null;
  const status = entry.status ?? 'pending';

  return (
    <Pressable
      onPress={() => onPress(entry.id)}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Ver avance de ${formatItemLabel(budgetItem)}`}
    >
      <View style={styles.heading}>
        <Text style={styles.category} numberOfLines={1}>{budgetItem.code ? `RUBRO ${budgetItem.code}` : 'AVANCE DE OBRA'}</Text>
        <Text style={[styles.status, styles[STATUS_STYLES[status]]]}>{STATUS_LABELS[status]}</Text>
      </View>
      <Text style={styles.title}>{budgetItem.description}</Text>
      <Text style={styles.value}>{formatQuantity(entry.quantity)} {budgetItem.unit}</Text>
      {entry.notes && <Text style={styles.body}>{entry.notes}</Text>}
      {entry.photos.length > 0 && (
        <PhotoThumbnails
          size={56}
          photos={entry.photos.map((photo) => ({ key: photo.id, source: toSource(photo.url) }))}
        />
      )}
      <Text style={styles.caption}>
        {formatDateTime(entry.recordedAt)} · {entry.recordedBy.fullName}
      </Text>
      <Text style={styles.caption}>{hasLocation ? 'Con ubicación' : 'Sin ubicación'}</Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, gap: spacing.sm, backgroundColor: colors.surface },
    heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    category: { flex: 1, fontSize: fontSize.caption, fontWeight: '600', color: colors.muted },
    status: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm, fontSize: fontSize.caption, fontWeight: '600' },
    pending: { color: colors.warningText, backgroundColor: colors.warningBackground },
    returned: { color: colors.errorText, backgroundColor: colors.errorBackground },
    approved: { color: colors.success, backgroundColor: colors.successSurface },
    voided: { color: colors.muted, backgroundColor: colors.track },
    title: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
    value: { fontSize: fontSize.bodyLg, fontWeight: '700', color: colors.primary },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}

const STATUS_LABELS = {
  pending: 'Pendiente',
  returned: 'Devuelto',
  approved: 'Aprobado',
  voided: 'Anulado',
} as const;

const STATUS_STYLES = {
  pending: 'pending',
  returned: 'returned',
  approved: 'approved',
  voided: 'voided',
} as const;
