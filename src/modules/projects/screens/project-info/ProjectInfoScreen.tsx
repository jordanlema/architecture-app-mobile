import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { useBudgetMutations } from '@/modules/budget/hooks/mutations/useBudgetMutations';
import { ProjectContractDetails } from '@/modules/projects/components/ProjectContractDetails';
import { ResidentSection } from '@/modules/projects/components/ResidentSection';
import { useProjectResident } from '@/modules/projects/hooks/mutations/useProjectResident';
import { useProjectDetail } from '@/modules/projects/hooks/queries/useProjectDetail';
import { useAvailableResidents } from '@/modules/residents/hooks/queries/useAvailableResidents';
import { AppButton } from '@/shared/components/AppButton';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { LoadingState } from '@/shared/components/LoadingState';
import { Screen } from '@/shared/components/Screen';
import { confirmDestructive } from '@/shared/utils/confirm-destructive';

export function ProjectInfoScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { data: project, isLoading, error, refetch } = useProjectDetail(projectId);
  const { mutate: deleteBudget, isPending: isDeleting } = useBudgetMutations(projectId).remove;
  const resident = useProjectResident(projectId);
  const { data: availableResidents = [] } = useAvailableResidents();

  if (isLoading) return <LoadingState />;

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

  return (
    <Screen variant="full">
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{project.name}</Text>
        <ProjectContractDetails project={project} />
        <ResidentSection
          resident={project.resident}
          availableResidents={availableResidents.filter(({ id }) => id !== project.resident?.id)}
          isSaving={resident.isSaving}
          onAssign={resident.assign}
          onRemove={resident.remove}
        />
        {project.budget.hasBudget && (
          <AppButton
            label="Eliminar presupuesto"
            variant="danger"
            isLoading={isDeleting}
            onPress={confirmDelete}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.lg },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
  });
}
