import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { AssignedProjectList } from '@/modules/projects/components/AssignedProjectList';
import { useAssignedProjects } from '@/modules/projects/hooks/queries/useAssignedProjects';
import { usePreloadProjectsOffline } from '@/modules/progress/hooks/usePreloadProjectsOffline';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { LoadingState } from '@/shared/components/LoadingState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';
import { Screen } from '@/shared/components/Screen';

export function AssignedProjectsScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { data: projects, isLoading, isRefetching, error, refetch } = useAssignedProjects();
  usePreloadProjectsOffline(projects);

  if (isLoading) return <LoadingState />;

  if (!projects) {
    return (
      <LoadErrorState message={error?.message ?? 'No se pudieron cargar tus obras.'} onRetry={() => void refetch()} />
    );
  }

  return (
    <Screen variant="full">
      <View style={styles.header}>
        <Text style={styles.title}>Obras asignadas</Text>
        <SavedDataNotice error={error} />
      </View>
      <AssignedProjectList
        projects={projects}
        isRefreshing={isRefetching}
        onRefresh={() => void refetch()}
        onOpenProject={(id) => router.push(`/projects/${id}`)}
      />
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    header: { paddingHorizontal: spacing.lg, paddingTop: spacing.screenTop, paddingBottom: spacing.sm, gap: spacing.xs },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
  });
}
