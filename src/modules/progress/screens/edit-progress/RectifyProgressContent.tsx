import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { EntryPhotosSection } from '@/modules/progress/components/EntryPhotosSection';
import { ProgressHistorySection } from '@/modules/progress/components/ProgressHistorySection';
import { ProgressForm } from '@/modules/progress/components/ProgressForm';
import { useCreateRectification } from '@/modules/progress/hooks/mutations/useCreateRectification';
import { useProgressHistory } from '@/modules/progress/hooks/queries/useProgressHistory';
import { usePhotoDraft } from '@/modules/progress/hooks/usePhotoDraft';
import { useProjectStartDate } from '@/modules/progress/hooks/queries/useProjectStartDate';
import { useRecordableItems } from '@/modules/progress/hooks/queries/useRecordableItems';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';
import type { ProgressFormInput, ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';
import { rectificationFormSchema } from '@/modules/progress/schemas/rectification.schema';
import { BackButton } from '@/shared/components/BackButton';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { TextField } from '@/shared/components/TextField';

interface RectifyProgressContentProps {
  projectId: string;
  entry: ProgressEntry;
  defaultValues: ProgressFormInput;
}

export function RectifyProgressContent({ projectId, entry, defaultValues }: RectifyProgressContentProps) {
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string>();
  const { data: items, isLoading, error, refetch } = useRecordableItems(projectId, {
    budgetItemId: entry.budgetItem.id,
    excludeProgressId: entry.id,
  });
  const projectStartDate = useProjectStartDate(projectId);
  const mutation = useCreateRectification(projectId, entry);
  const history = useProgressHistory(projectId, entry.id);
  const photoDraft = usePhotoDraft(entry.photos);

  if (isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!items) {
    return <LoadErrorState message={error?.message ?? 'No se pudo cargar el rubro del avance.'} onRetry={() => void refetch()} onBack={() => router.back()} />;
  }

  const submit = (progress: ProgressFormValues) => {
    const result = rectificationFormSchema.safeParse({ reason });
    if (!result.success) {
      setReasonError(result.error.issues[0]?.message ?? 'Explica el motivo de la rectificación');
      return;
    }
    setReasonError(undefined);
    mutation.mutate(
      { progress, rectification: result.data, photoChanges: photoDraft.changes },
      { onSuccess: () => router.back() },
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <Text style={styles.title}>Rectificar planilla</Text>
      </View>
      <Text style={styles.description}>Se guardará una nueva versión. La planilla aprobada permanecerá en el historial.</Text>
      <ProgressHistorySection versions={history.data?.versions ?? []} isLoading={history.isLoading} isError={history.isError} />
      <ProgressForm
        items={items}
        defaultValues={defaultValues}
        projectStartDate={projectStartDate}
        submitLabel="Enviar rectificación"
        isSubmitting={mutation.isPending}
        onSubmit={submit}
      >
        <TextField
          label="Motivo de la rectificación"
          value={reason}
          onChangeText={(value) => {
            setReason(value);
            setReasonError(undefined);
          }}
          multiline
          maxLength={2000}
          placeholder="Explica qué dato se corrige y por qué"
          error={reasonError}
        />
        <EntryPhotosSection
          savedPhotos={photoDraft.keptPhotos}
          newPhotos={photoDraft.newPhotos}
          freeSlots={photoDraft.freeSlots}
          onAdd={photoDraft.add}
          onRemoveSaved={photoDraft.removeSaved}
          onRemoveNew={photoDraft.removeNew}
        />
      </ProgressForm>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.cancelButton}>
        <Text style={styles.cancelLabel}>Cancelar</Text>
      </Pressable>
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { flex: 1, fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    description: { color: colors.muted, fontSize: fontSize.body },
    cancelButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    cancelLabel: { color: colors.text, fontSize: fontSize.label, fontWeight: '500' },
  });
}
