import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';
import { useReviewProgress } from '@/modules/progress/hooks/mutations/useReviewProgress';
import { useProgressHistory } from '@/modules/progress/hooks/queries/useProgressHistory';
import { useApiImageSource } from '@/lib/api/useApiImageSource';
import { PhotoThumbnails } from '@/modules/progress/components/PhotoThumbnails';
import { ProgressHistorySection } from '@/modules/progress/components/ProgressHistorySection';
import { BackButton } from '@/shared/components/BackButton';

interface ProgressReviewContentProps {
  projectId: string;
  entry: ProgressEntry;
  canReview: boolean;
  onBack: () => void;
}

export function ProgressReviewContent({ projectId, entry, canReview, onBack }: ProgressReviewContentProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [observation, setObservation] = useState('');
  const review = useReviewProgress(projectId, entry.id);
  const history = useProgressHistory(projectId, entry.id);
  const toSource = useApiImageSource();
  const isPending = entry.status === 'pending';

  const submit = (decision: 'approved' | 'returned') =>
    review.mutate({ decision, observation: observation.trim() || undefined });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}><BackButton onPress={onBack} /><Text style={styles.title}>Detalle de planilla</Text></View>
      <Text style={styles.item}>{entry.budgetItem.description}</Text>
      <Text style={styles.value}>{entry.quantity} {entry.budgetItem.unit}</Text>
      <Text style={styles.caption}>Reportó {entry.recordedBy.fullName}</Text>
      {entry.status && <Text style={styles.status}>Estado: {STATUS_LABELS[entry.status]}</Text>}
      {entry.notes && <Text style={styles.body}>{entry.notes}</Text>}
      {entry.observation && <Text style={styles.notice}>Observación: {entry.observation}</Text>}
      {entry.photos.length > 0 && (
        <PhotoThumbnails
          photos={entry.photos.map((photo) => ({ key: photo.id, source: toSource(photo.url) }))}
        />
      )}
      <ProgressHistorySection versions={history.data?.versions ?? []} isLoading={history.isLoading} isError={history.isError} />
      {canReview && isPending && (
        <View style={styles.reviewBox}>
          <Text style={styles.label}>Observaciones de revisión</Text>
          <TextInput
            value={observation}
            onChangeText={setObservation}
            multiline
            maxLength={2000}
            placeholder="Obligatoria para devolver la planilla"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          {review.isError && <Text style={styles.error}>{review.error.message}</Text>}
          {review.isPending ? <ActivityIndicator /> : (
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={() => submit('returned')} style={styles.returnButton}>
                <Text style={styles.returnText}>Devolver</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => submit('approved')} style={styles.approveButton}>
                <Text style={styles.approveText}>Aprobar</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { padding: spacing.lg, gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    item: { fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text },
    value: { fontSize: fontSize.title, fontWeight: '700', color: colors.primary },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    status: { color: colors.primary, fontWeight: '600' },
    body: { color: colors.text, fontSize: fontSize.body },
    notice: { color: colors.warningText, backgroundColor: colors.warningBackground, padding: spacing.md, borderRadius: radius.md },
    reviewBox: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
    label: { color: colors.text, fontWeight: '600' },
    input: { minHeight: 96, textAlignVertical: 'top', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text },
    actions: { flexDirection: 'row', gap: spacing.sm },
    returnButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
    returnText: { color: colors.text, fontWeight: '600' },
    approveButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    approveText: { color: colors.onPrimary, fontWeight: '600' },
    error: { color: colors.danger },
  });
}

const STATUS_LABELS = {
  pending: 'Pendiente de revisión',
  returned: 'Devuelta para corrección',
  approved: 'Aprobada',
  voided: 'Anulada',
} as const;
