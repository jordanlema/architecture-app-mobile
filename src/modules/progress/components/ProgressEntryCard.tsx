import { Pressable, StyleSheet, Text } from 'react-native';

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

  return (
    <Pressable
      onPress={() => onPress(entry.id)}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Ver avance de ${formatItemLabel(budgetItem)}`}
    >
      <Text style={styles.title}>
        {formatItemLabel(budgetItem)}
      </Text>
      <Text style={styles.body}>{formatQuantity(entry.quantity)} {budgetItem.unit}</Text>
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
    title: { fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}
