import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { formatItemLabel } from '@/lib/format';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { useBudgetItem } from '@/modules/budget/hooks/queries/useBudgetItem';
import { ProgressEntryCard } from '@/modules/progress/components/ProgressEntryCard';
import { useProgressEntries } from '@/modules/progress/hooks/queries/useProgressEntries';
import { BackButton } from '@/shared/components/BackButton';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { LoadingState } from '@/shared/components/LoadingState';
import { loadNextPage } from '@/shared/utils/load-next-page';

export function BudgetItemScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId, budgetItemId } = useLocalSearchParams<{ projectId: string; budgetItemId: string }>();
  const [filters] = useState(() => ({ budgetItemId }));
  const { data: item, isLoading, error, refetch } = useBudgetItem(projectId, budgetItemId);
  const entries = useProgressEntries(projectId, filters);

  if (isLoading) return <LoadingState />;

  if (!item) {
    return (
      <LoadErrorState
        message={error?.message ?? 'No se encontró el rubro.'}
        onRetry={() => void refetch()}
        onBack={() => router.back()}
      />
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={entries.data ?? []}
      keyExtractor={(entry) => entry.id}
      refreshing={entries.isRefetching && !entries.isFetchingNextPage}
      onRefresh={() => { void refetch(); void entries.refetch(); }}
      onEndReached={() => loadNextPage(entries)}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <BackButton onPress={() => router.back()} />
            <Text style={styles.title}>{formatItemLabel(item)}</Text>
          </View>
          <Text style={styles.section}>Avances</Text>
          {entries.error && <Text style={styles.caption}>{entries.error.message}</Text>}
        </View>
      }
      ListEmptyComponent={
        entries.isLoading
          ? <ActivityIndicator />
          : <EmptyState message="Este rubro aún no tiene avances registrados." />
      }
      ListFooterComponent={entries.isFetchingNextPage ? <ActivityIndicator /> : undefined}
      renderItem={({ item: entry }) => (
        <ProgressEntryCard
          entry={entry}
          onPress={(entryId) => router.push(`/projects/${projectId}/progress/${entryId}`)}
        />
      )}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.sm },
    header: { gap: spacing.md },
    titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    title: { flex: 1, fontSize: fontSize.title, fontWeight: '600', color: colors.text},
    section: { fontSize: fontSize.section, fontWeight: '600' },
    caption: { color: colors.muted },
  });
}
