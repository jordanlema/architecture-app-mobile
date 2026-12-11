import { useRouter } from 'expo-router';
import { useState } from 'react';

import { ProjectListContent } from '@/modules/projects/components/ProjectListContent';
import { ProjectsHeader } from '@/modules/projects/components/ProjectsHeader';
import { StatusTabs } from '@/modules/projects/components/StatusTabs';
import { useProjectOverviews } from '@/modules/projects/hooks/queries/useProjectOverviews';
import { useProjects } from '@/modules/projects/hooks/queries/useProjects';
import type { ProjectStatus } from '@/modules/projects/interfaces/project.interface';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { LoadingState } from '@/shared/components/LoadingState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';
import { Screen } from '@/shared/components/Screen';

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
    <Screen variant="full">
      <ProjectsHeader onNewProject={() => router.push('/projects/new')} />
      <StatusTabs value={status} onChange={setStatus} />
      {isLoading && <LoadingState />}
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
    </Screen>
  );
}
