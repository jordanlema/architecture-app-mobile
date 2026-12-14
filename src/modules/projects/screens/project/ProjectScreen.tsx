import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, View } from 'react-native';

import { toLocalDateString } from '@/lib/calendar-date';
import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { spacing } from '@/lib/theme';
import { ProjectNotStartedNotice } from '@/modules/progress/components/ProjectNotStartedNotice';
import { ProjectIncidentsTab } from '@/modules/incidents/screens/ProjectIncidentsTab';
import { useProgressSummary } from '@/modules/progress/hooks/queries/useProgressSummary';
import { ProjectProgressTab } from '@/modules/progress/screens/project-progress/ProjectProgressTab';
import { ProjectSummaryTab } from '@/modules/progress/screens/project-summary/ProjectSummaryTab';
import { ProjectExpensesTab } from '@/modules/expenses/screens/ProjectExpensesTab';
import { ProjectHeader } from '@/modules/projects/components/ProjectHeader';
import { PROJECT_DETAIL_MAP_ZOOM } from '@/modules/projects/constants/project-location.constants';
import { ProjectTabs } from '@/modules/projects/components/ProjectTabs';
import { useProjectTabs } from '@/modules/projects/hooks/useProjectTabs';
import { ProjectBudgetTab } from '@/modules/projects/screens/project/ProjectBudgetTab';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { Fab } from '@/shared/components/Fab';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';
import type { ProjectTabKey } from '@/modules/projects/constants/project-tabs.constants';

export function ProjectScreen() {
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const isArchitect = useSessionStore(selectIsArchitect);
  const tabs = useProjectTabs();
  const [activeTab, setActiveTab] = useState<ProjectTabKey>('budget');
  const { data: summary, isLoading, isRefetching, error, refetch } = useProgressSummary(projectId);

  if (isLoading) return <ActivityIndicator style={styles.loader} />;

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
  const hasMapCoordinates = summary.project.latitude != null && summary.project.longitude != null;
  const openMap = () => {
    if (!hasMapCoordinates) return;
    const { latitude, longitude } = summary.project;
    const url = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${PROJECT_DETAIL_MAP_ZOOM}/${latitude}/${longitude}`;
    void Linking.openURL(url).catch(() => Alert.alert('No se pudo abrir el mapa', 'Revisa la conexión e inténtalo de nuevo.'));
  };

  return (
    <View style={styles.screen}>
      <View style={styles.fixed}>
        <ProjectHeader
          name={summary.project.name}
          location={summary.project.location}
          onBack={() => router.back()}
          onOpenInfo={isArchitect ? () => router.push(`/projects/${projectId}/info`) : undefined}
          onOpenMap={hasMapCoordinates ? openMap : undefined}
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
      {activeTab === 'incidents' && <ProjectIncidentsTab projectId={projectId} />}
      {activeTab === 'expenses' && <ProjectExpensesTab projectId={projectId} />}
      {activeTab === 'summary' && <ProjectSummaryTab projectId={projectId} />}
      {isArchitect && canRecordProgress && (
        <Fab label="+ Avance" onPress={() => router.push(`/projects/${projectId}/progress/new`)} />
      )}
      {activeTab === 'incidents' && (
        <Fab label="+ Imprevisto" onPress={() => router.push(`/projects/${projectId}/incidents/new`)} />
      )}
      {activeTab === 'expenses' && (
        <Fab label="+ Gasto" onPress={() => router.push(`/projects/${projectId}/expenses/new`)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1 },
  screen: { flex: 1 },
  fixed: { paddingTop: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.xs },
});
