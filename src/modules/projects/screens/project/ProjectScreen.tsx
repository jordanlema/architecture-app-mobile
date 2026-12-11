import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { toLocalDateString } from '@/lib/calendar-date';
import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectNotStartedNotice } from '@/modules/progress/components/ProjectNotStartedNotice';
import { useProgressSummary } from '@/modules/progress/hooks/queries/useProgressSummary';
import { ProjectProgressTab } from '@/modules/progress/screens/project-progress/ProjectProgressTab';
import { ProjectSummaryTab } from '@/modules/progress/screens/project-summary/ProjectSummaryTab';
import { ProjectHeader } from '@/modules/projects/components/ProjectHeader';
import { ProjectTabs } from '@/modules/projects/components/ProjectTabs';
import { useProjectTabs } from '@/modules/projects/hooks/useProjectTabs';
import { ProjectBudgetTab } from '@/modules/projects/screens/project/ProjectBudgetTab';
import { Fab } from '@/shared/components/Fab';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { LoadingState } from '@/shared/components/LoadingState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';
import { Screen } from '@/shared/components/Screen';
import type { ProjectTabKey } from '@/modules/projects/constants/project-tabs.constants';

export function ProjectScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const isArchitect = useSessionStore(selectIsArchitect);
  const tabs = useProjectTabs();
  const [activeTab, setActiveTab] = useState<ProjectTabKey>('budget');
  const { data: summary, isLoading, isRefetching, error, refetch } = useProgressSummary(projectId);

  if (isLoading) return <LoadingState />;

  if (!summary) {
    return (
      <LoadErrorState
        message={error?.message ?? 'No se pudo cargar la obra.'}
        onRetry={() => void refetch()}
        onBack={() => router.back()}
      />
    );
  }

  const { startDate } = summary.project;
  const hasStarted = !startDate || startDate <= toLocalDateString(new Date());
  const canRecordProgress = hasStarted && summary.categories.length > 0;

  return (
    <Screen variant="full">
      <View style={styles.fixed}>
        <ProjectHeader
          name={summary.project.name}
          location={summary.project.location}
          onBack={() => router.back()}
          onOpenInfo={isArchitect ? () => router.push(`/projects/${projectId}/info`) : undefined}
        />
        <ProjectTabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />
        <SavedDataNotice error={error} />
        {!hasStarted && startDate && <ProjectNotStartedNotice startDate={startDate} />}
      </View>
      {activeTab === 'budget' && (
        <ProjectBudgetTab
          projectId={projectId}
          categories={summary.categories}
          isRefreshing={isRefetching}
          onRefresh={() => void refetch()}
        />
      )}
      {activeTab === 'progress' && <ProjectProgressTab projectId={projectId} />}
      {activeTab === 'summary' && <ProjectSummaryTab projectId={projectId} />}
      {canRecordProgress && (
        <Fab label="+ Avance" onPress={() => router.push(`/projects/${projectId}/progress/new`)} />
      )}
    </Screen>
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    fixed: { paddingTop: spacing.screenTop, paddingHorizontal: spacing.lg, gap: spacing.xs },
  });
}
