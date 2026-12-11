import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text } from 'react-native';

import { formatItemLabel } from '@/lib/format';
import { fontSize, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { NewPhotosField } from '@/modules/progress/components/NewPhotosField';
import { ProgressForm } from '@/modules/progress/components/ProgressForm';
import { useRegisterProgress } from '@/modules/progress/hooks/mutations/useRegisterProgress';
import { useProjectStartDate } from '@/modules/progress/hooks/queries/useProjectStartDate';
import { useRecordableItems } from '@/modules/progress/hooks/queries/useRecordableItems';
import { createEmptyProgressForm } from '@/modules/progress/utils/progress.mapper';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import type { ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';

export function NewProgressScreen() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { data: items, isLoading, error, refetch } = useRecordableItems(projectId);
  const projectStartDate = useProjectStartDate(projectId);
  const [defaultValues] = useState(() => createEmptyProgressForm(new Date()));
  const { mutate, isPending } = useRegisterProgress(projectId);
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);

  if (isLoading) return <ActivityIndicator style={styles.loader} />;

  if (!items) {
    return (
      <LoadErrorState
        message={error?.message ?? 'No se pudieron cargar los rubros de la obra.'}
        onRetry={() => void refetch()}
        onBack={() => router.back()}
      />
    );
  }

  // La etiqueta identifica el avance en la lista de pendientes mientras espera envío.
  const submit = (form: ProgressFormValues) => {
    const item = items.find(({ id }) => id === form.budgetItemId);
    const itemLabel = item ? formatItemLabel(item) : '';
    mutate({ form, photos, itemLabel }, { onSuccess: () => router.back() });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Registrar avance</Text>
      {items.length === 0 ? (
        <Text style={styles.caption}>La obra aún no tiene presupuesto cargado.</Text>
      ) : (
        <ProgressForm
          items={items}
          defaultValues={defaultValues}
          projectStartDate={projectStartDate}
          submitLabel="Registrar avance"
          isSubmitting={isPending}
          onSubmit={submit}
        >
          <NewPhotosField photos={photos} onChange={setPhotos} />
        </ProgressForm>
      )}
      <Button title="Cancelar" color={colors.muted} onPress={() => router.back()} />
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    container: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.md },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text},
    caption: { color: colors.muted },
  });
}
