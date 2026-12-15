import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing } from '@/lib/theme';
import { useSessionStore } from '@/lib/session';
import { ProjectListContent } from '@/modules/projects/components/ProjectListContent';
import { ProjectsHeader } from '@/modules/projects/components/ProjectsHeader';
import { StatusTabs } from '@/modules/projects/components/StatusTabs';
import { useProjectOverviews } from '@/modules/projects/hooks/queries/useProjectOverviews';
import { useProjects } from '@/modules/projects/hooks/queries/useProjects';
import { useRestoreProject } from '@/modules/projects/hooks/mutations/useRestoreProject';
import type { ProjectStatus } from '@/modules/projects/interfaces/project.interface';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';

export function ProjectsListScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<ProjectStatus>('in_progress');
  const restore = useRestoreProject();
  const { data: inProgressProjects, isLoading: isLoadingInProgress, isRefetching: isRefreshingInProgress, error: inProgressError, refetch: refetchInProgress } = useProjects('in_progress');
  const { data: completedProjects, isLoading: isLoadingCompleted, isRefetching: isRefreshingCompleted, error: completedError, refetch: refetchCompleted } = useProjects('completed');
  const { data: archivedProjects, isLoading: isLoadingArchived, isRefetching: isRefreshingArchived, error: archivedError, refetch: refetchArchived } = useProjects('archived');
  const { data: overviews, refetch: refetchOverviews } = useProjectOverviews();
  const fullName = useSessionStore((state) => state.session?.fullName ?? '');
  const projects = status === 'in_progress' ? inProgressProjects : status === 'completed' ? completedProjects : archivedProjects;
  const isLoading = status === 'in_progress' ? isLoadingInProgress : status === 'completed' ? isLoadingCompleted : isLoadingArchived;
  const isRefetching = status === 'in_progress' ? isRefreshingInProgress : status === 'completed' ? isRefreshingCompleted : isRefreshingArchived;
  const error = status === 'in_progress' ? inProgressError : status === 'completed' ? completedError : archivedError;

  const refresh = () => {
    void refetchInProgress();
    void refetchCompleted();
    void refetchArchived();
    void refetchOverviews();
  };

  return (
    <View style={styles.screen}>
      <ProjectsHeader
        userName={fullName}
        inProgressCount={inProgressProjects?.length ?? 0}
        completedCount={completedProjects?.length ?? 0}
        onNewProject={() => router.push('/projects/new')}
      />
      <StatusTabs value={status} onChange={setStatus} />

      {isLoading && <ActivityIndicator style={styles.loader} />}
      {!isLoading && !projects && (
        <LoadErrorState message={error?.message ?? 'No se pudieron cargar tus obras.'} onRetry={refresh} />
      )}
      {projects && (
        <>
          <SavedDataNotice error={error} />
          <ProjectListContent
            projects={projects}
            status={status}
            overviews={overviews}
            isRefreshing={isRefetching}
            onRefresh={refresh}
          onOpenProject={(id) => router.push(`/projects/${id}`)}
            onRestoreProject={(id) => restore.mutate(id)}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm },
  loader: { flex: 1 },
});
