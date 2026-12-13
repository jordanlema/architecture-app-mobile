import { ActivityIndicator, FlatList, StyleSheet, Text } from 'react-native';

import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { IncidentCard } from '@/modules/incidents/components/IncidentCard';
import { useReviewIncident } from '@/modules/incidents/hooks/mutations/useReviewIncident';
import { useIncidents } from '@/modules/incidents/hooks/queries/useIncidents';
import type { ReviewIncidentPayload } from '@/modules/incidents/schemas/incident.schema';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';

interface ProjectIncidentsTabProps {
  projectId: string;
}

export function ProjectIncidentsTab({ projectId }: ProjectIncidentsTabProps) {
  const styles = useThemedStyles(createStyles);
  const canReview = useSessionStore(selectIsArchitect);
  const incidents = useIncidents(projectId);
  const review = useReviewIncident(projectId);
  if (incidents.isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!incidents.data && !incidents.isLoading) {
    return <LoadErrorState message={incidents.error?.message ?? 'No se pudieron cargar los imprevistos.'} onRetry={() => void incidents.refetch()} />;
  }
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={incidents.data ?? []}
      keyExtractor={(incident) => incident.id}
      refreshing={incidents.isRefetching}
      onRefresh={() => void incidents.refetch()}
      ListHeaderComponent={<SavedDataNotice error={incidents.error} />}
      ListEmptyComponent={<Text style={styles.empty}>Todavía no hay imprevistos registrados en esta obra.</Text>}
      renderItem={({ item }) => (
        <IncidentCard
          incident={item}
          canReview={canReview}
          isReviewing={review.isPending}
          onReview={(incidentId, input: ReviewIncidentPayload) => review.mutate({ incidentId, input })}
        />
      )}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxxl * 2, gap: spacing.md, flexGrow: 1 },
    empty: { color: colors.muted, textAlign: 'center', marginTop: spacing.xl },
  });
}
