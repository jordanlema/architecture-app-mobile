import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { EntryPhotosSection } from '@/modules/progress/components/EntryPhotosSection';
import { ProgressForm } from '@/modules/progress/components/ProgressForm';
import { useProgressEntryMutations } from '@/modules/progress/hooks/mutations/useProgressEntryMutations';
import { usePhotoDraft } from '@/modules/progress/hooks/usePhotoDraft';
import { useProjectStartDate } from '@/modules/progress/hooks/queries/useProjectStartDate';
import { useRecordableItems } from '@/modules/progress/hooks/queries/useRecordableItems';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { BackButton } from '@/shared/components/BackButton';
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
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <Text style={styles.title}>Editar avance</Text>
      </View>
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
      {deactivate.isPending ? (
        <ActivityIndicator color={colors.danger} />
      ) : (
        <Pressable onPress={confirmVoid} accessibilityRole="button" style={styles.dangerButton}>
          <Text style={styles.dangerLabel}>Anular avance</Text>
        </Pressable>
      )}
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
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
    title: { flex: 1, fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    dangerButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.errorBackground },
    dangerLabel: { color: colors.errorText, fontSize: fontSize.label, fontWeight: '600' },
    cancelButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    cancelLabel: { color: colors.text, fontSize: fontSize.label, fontWeight: '500' },
  });
}
