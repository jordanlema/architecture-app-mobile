import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing } from '@/lib/theme';
import { ProjectListContent } from '@/modules/projects/components/ProjectListContent';
import { ProjectsHeader } from '@/modules/projects/components/ProjectsHeader';
import { StatusTabs } from '@/modules/projects/components/StatusTabs';
import { useProjectOverviews } from '@/modules/projects/hooks/queries/useProjectOverviews';
import { useProjects } from '@/modules/projects/hooks/queries/useProjects';
import type { ProjectStatus } from '@/modules/projects/interfaces/project.interface';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';

export function ProjectsListScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<ProjectStatus>('in_progress');
  const { data: projects, isLoading, isRefetching, error, refetch } = useProjects(status);
  const { data: overviews, refetch: refetchOverviews } = useProjectOverviews();

  const refresh = () => {
    void refetch();
    void refetchOverviews();
  };

  return (
    <View style={styles.screen}>
      <ProjectsHeader onNewProject={() => router.push('/projects/new')} />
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
