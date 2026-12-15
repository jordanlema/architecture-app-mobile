import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import { ProjectForm } from '@/modules/projects/components/ProjectForm';
import { useUpdateProject } from '@/modules/projects/hooks/mutations/useUpdateProject';
import { useProjectDetail } from '@/modules/projects/hooks/queries/useProjectDetail';
import { useProjectLocation } from '@/modules/projects/hooks/useProjectLocation';
import { BackButton } from '@/shared/components/BackButton';
import { LoadErrorState } from '@/shared/components/LoadErrorState';

export function EditProjectScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { data: project, isLoading, error, refetch } = useProjectDetail(projectId);
  const update = useUpdateProject();
  const { getCurrentLocation, resolveAddress } = useProjectLocation();

  if (isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!project) {
    return <LoadErrorState message={error?.message ?? 'No se pudo cargar la obra.'} onRetry={() => void refetch()} onBack={() => router.back()} />;
  }

  const defaultValues = {
    name: project.name,
    location: project.location,
    client: project.client,
    startDate: project.startDate,
    durationDays: String(project.durationDays),
    totalBudget: String(project.totalBudget),
    latitude: project.latitude,
    longitude: project.longitude,
  };
  const save = (payload: CreateProjectPayload) => update.mutate({ projectId, payload }, {
    onSuccess: () => router.replace(`/projects/${projectId}/info`),
  });

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <Text style={styles.title}>Editar obra</Text>
      </View>
      <ProjectForm
        isSaving={update.isPending}
        defaultValues={defaultValues}
        submitLabel="Guardar cambios"
        onSubmit={save}
        onCancel={() => router.back()}
        onResolveAddress={resolveAddress}
        onGetCurrentLocation={getCurrentLocation}
      />
      {update.error && <Text style={styles.error}>{update.error.message}</Text>}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    error: { color: colors.danger },
  });
}
