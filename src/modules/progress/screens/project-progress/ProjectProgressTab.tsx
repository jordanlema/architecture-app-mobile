import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from 'react-native';

import { useIsOnline } from '@/lib/query/useIsOnline';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressEntryCard } from '@/modules/progress/components/ProgressEntryCard';
import { ProgressEmptyState } from '@/modules/progress/components/ProgressEmptyState';
import { ProgressFiltersBar } from '@/modules/progress/components/ProgressFiltersBar';
import { PendingProgressSection } from '@/modules/progress/components/PendingProgressSection';
import { useDiscardPendingProgress } from '@/modules/progress/hooks/mutations/useDiscardPendingProgress';
import { usePendingProgress } from '@/modules/progress/hooks/queries/usePendingProgress';
import { useProgressFilterOptions } from '@/modules/progress/hooks/queries/useProgressFilterOptions';
import { useProgressEntries } from '@/modules/progress/hooks/queries/useProgressEntries';
import type { ProgressEntry, ProgressEntryFilters } from '@/modules/progress/interfaces/progress-entry.interface';
import { groupEntriesByDay } from '@/modules/progress/utils/group-entries-by-day';
import { OFFLINE_MESSAGES } from '@/shared/constants/offline.constants';
import { loadNextPage } from '@/shared/utils/load-next-page';

const groupByToday = (entries: ProgressEntry[]) => groupEntriesByDay(entries, new Date());

interface ProjectProgressTabProps {
  projectId: string;
}

export function ProjectProgressTab({ projectId }: ProjectProgressTabProps) {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const [filters, setFilters] = useState<ProgressEntryFilters>({});
  const { data: filterOptions } = useProgressFilterOptions(projectId);
  const timeline = useProgressEntries(projectId, filters, groupByToday);
  const { data: pendingEntries } = usePendingProgress((entries) => entries.filter((entry) => entry.projectId === projectId));
  const discardPending = useDiscardPendingProgress();
  const isOnline = useIsOnline();
  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <SectionList
      contentContainerStyle={styles.list}
      sections={timeline.data ?? []}
      keyExtractor={(entry) => entry.id}
      refreshing={timeline.isRefetching && !timeline.isFetchingNextPage}
      onRefresh={() => void timeline.refetch()}
      onEndReached={() => loadNextPage(timeline)}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <Text style={styles.overline}>CONTROL DE AVANCES</Text>
            <Text style={styles.heading}>Informes de obra</Text>
            <Text style={styles.caption}>Revisa reportes, evidencias y observaciones del equipo.</Text>
          </View>
          <PendingProgressSection entries={pendingEntries ?? []} onDiscard={(id) => discardPending.mutate(id)} />
          {filterOptions && <ProgressFiltersBar filters={filters} options={filterOptions} onChange={setFilters} />}
          {timeline.error && <Text style={styles.caption}>{timeline.error.message}</Text>}
        </View>
      }
      ListEmptyComponent={
        timeline.isLoading
          ? <ActivityIndicator />
          : isOnline
            ? <ProgressEmptyState hasActiveFilters={hasActiveFilters} onClearFilters={() => setFilters({})} />
            : <Text style={styles.caption}>{OFFLINE_MESSAGES.required}</Text>
      }
      ListFooterComponent={timeline.isFetchingNextPage ? <ActivityIndicator /> : undefined}
      renderSectionHeader={({ section }) => <Text style={styles.day}>{section.title}</Text>}
      renderItem={({ item }) => (
        <ProgressEntryCard
          entry={item}
          onPress={(entryId) => router.push(`/projects/${projectId}/progress/${entryId}`)}
        />
      )}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md, paddingBottom: spacing.xxxl * 2 },
    header: { gap: spacing.xs, paddingBottom: spacing.sm },
    overline: { color: colors.muted, fontSize: fontSize.caption, fontWeight: '600', letterSpacing: 1 },
    heading: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
    day: { fontSize: fontSize.bodyLg, fontWeight: '700', marginTop: spacing.md, textTransform: 'capitalize', color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}
