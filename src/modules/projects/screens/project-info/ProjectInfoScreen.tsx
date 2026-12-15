import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { useBudgetMutations } from '@/modules/budget/hooks/mutations/useBudgetMutations';
import { ProjectContractDetails } from '@/modules/projects/components/ProjectContractDetails';
import { ResidentSection } from '@/modules/projects/components/ResidentSection';
import { useProjectResident } from '@/modules/projects/hooks/mutations/useProjectResident';
import { useProjectDetail } from '@/modules/projects/hooks/queries/useProjectDetail';
import { useArchiveProject } from '@/modules/projects/hooks/mutations/useArchiveProject';
import { useAvailableResidents } from '@/modules/residents/hooks/queries/useAvailableResidents';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';
import { confirmDestructive } from '@/shared/utils/confirm-destructive';

export function ProjectInfoScreen() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { data: project, isLoading, error, refetch } = useProjectDetail(projectId);
  const { mutate: deleteBudget, isPending: isDeleting } = useBudgetMutations(projectId).remove;
  const resident = useProjectResident(projectId);
  const archive = useArchiveProject(projectId);
  const { data: availableResidents = [] } = useAvailableResidents();

  if (isLoading) return <ActivityIndicator style={styles.loader} />;

  if (!project) {
    return (
      <LoadErrorState
        message={error?.message ?? 'No se pudo cargar la obra.'}
        onRetry={() => void refetch()}
        onBack={() => router.back()}
      />
    );
  }

  const confirmDelete = () =>
    confirmDestructive({
      title: 'Eliminar presupuesto',
      message: 'Se borrarán todas las categorías y rubros de esta obra. ¿Continuar?',
      confirmLabel: 'Eliminar',
      onConfirm: () => deleteBudget(),
    });
  const confirmArchive = () => confirmDestructive({
    title: 'Archivar obra',
    message: 'La obra dejará de aparecer entre las activas. Su información e historial se conservarán y podrás restaurarla.',
    confirmLabel: 'Archivar',
    onConfirm: () => archive.mutate(undefined, { onSuccess: () => router.replace('/projects-list') }),
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{project.name}</Text>
      </View>
      <View style={styles.projectActions}>
        <Pressable onPress={() => router.push(`/projects/${projectId}/edit`)} accessibilityRole="button" style={styles.secondaryButton}>
          <Text style={styles.secondaryLabel}>Editar obra</Text>
        </Pressable>
        <Pressable onPress={confirmArchive} accessibilityRole="button" style={styles.archiveButton}>
          <Text style={styles.archiveLabel}>Archivar</Text>
        </Pressable>
      </View>
      <SavedDataNotice error={error} />
      <ProjectContractDetails project={project} />
      <ResidentSection
        resident={project.resident}
        availableResidents={availableResidents.filter(({ id }) => id !== project.resident?.id)}
        isSaving={resident.isSaving}
        onAssign={resident.assign}
        onRemove={resident.remove}
        onCreateResident={() => router.push('/residents/new')}
      />
      {project.budget.hasBudget && (isDeleting
        ? <ActivityIndicator color={colors.danger} />
        : <Pressable onPress={confirmDelete} accessibilityRole="button" style={styles.dangerButton}>
            <Text style={styles.dangerLabel}>Eliminar presupuesto</Text>
          </Pressable>)}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md },
    header: { minHeight: 48, justifyContent: 'center' },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    projectActions: { flexDirection: 'row', gap: spacing.sm },
    secondaryButton: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    secondaryLabel: { color: colors.text, fontSize: fontSize.label, fontWeight: '600' },
    archiveButton: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.errorBackground },
    archiveLabel: { color: colors.errorText, fontSize: fontSize.label, fontWeight: '600' },
    dangerButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.errorBackground },
    dangerLabel: { color: colors.errorText, fontSize: fontSize.label, fontWeight: '600' },
  });
}
