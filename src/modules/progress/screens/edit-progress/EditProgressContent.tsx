import { useRouter } from 'expo-router';
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text } from 'react-native';

import { fontSize, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { EntryPhotosSection } from '@/modules/progress/components/EntryPhotosSection';
import { ProgressForm } from '@/modules/progress/components/ProgressForm';
import { useProgressEntryMutations } from '@/modules/progress/hooks/mutations/useProgressEntryMutations';
import { usePhotoDraft } from '@/modules/progress/hooks/usePhotoDraft';
import { useProjectStartDate } from '@/modules/progress/hooks/queries/useProjectStartDate';
import { useRecordableItems } from '@/modules/progress/hooks/queries/useRecordableItems';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { confirmDestructive } from '@/shared/utils/confirm-destructive';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';
import type { ProgressFormInput, ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';

interface EditProgressContentProps {
  projectId: string;
  entry: ProgressEntry;
  defaultValues: ProgressFormInput;
}

export function EditProgressContent({ projectId, entry, defaultValues }: EditProgressContentProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { data: items, isLoading, error, refetch } = useRecordableItems(projectId, {
    budgetItemId: entry.budgetItem.id,
    excludeProgressId: entry.id,
  });
  const projectStartDate = useProjectStartDate(projectId);
  const { update, deactivate } = useProgressEntryMutations(projectId, entry);
  const photoDraft = usePhotoDraft(entry.photos);

  if (isLoading) return <ActivityIndicator style={styles.loader} />;

  if (!items) {
    return (
      <LoadErrorState
        message={error?.message ?? 'No se pudo cargar el rubro del avance.'}
        onRetry={() => void refetch()}
        onBack={() => router.back()}
      />
    );
  }

  const submit = (form: ProgressFormValues) =>
    update.mutate({ form, photoChanges: photoDraft.changes }, { onSuccess: () => router.back() });
  const confirmVoid = () =>
    confirmDestructive({
      title: 'Anular avance',
      message: 'El avance dejará de contar en el progreso de la obra. ¿Continuar?',
      confirmLabel: 'Anular',
      onConfirm: () => deactivate.mutate(undefined, { onSuccess: () => router.back() }),
    });

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Editar avance</Text>
      <ProgressForm
        items={items}
        defaultValues={defaultValues}
        projectStartDate={projectStartDate}
        submitLabel="Guardar cambios"
        isSubmitting={update.isPending}
        onSubmit={submit}
      >
        <EntryPhotosSection
          savedPhotos={photoDraft.keptPhotos}
          newPhotos={photoDraft.newPhotos}
          freeSlots={photoDraft.freeSlots}
          onAdd={photoDraft.add}
          onRemoveSaved={photoDraft.removeSaved}
          onRemoveNew={photoDraft.removeNew}
        />
      </ProgressForm>
      {deactivate.isPending
        ? <ActivityIndicator />
        : <Button title="Anular avance" color={colors.danger} onPress={confirmVoid} />}
      <Button title="Cancelar" color={colors.muted} onPress={() => router.back()} />
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    container: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.md },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text},
  });
}
