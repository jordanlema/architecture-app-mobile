import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ResidentActivityCard } from '@/modules/residents/components/ResidentActivityCard';
import { useResident } from '@/modules/residents/hooks/queries/useResident';
import { useResidentActivity } from '@/modules/residents/hooks/queries/useResidentActivity';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { loadNextPage } from '@/shared/utils/load-next-page';

export function ResidentActivityScreen() {
  const styles = useThemedStyles(createStyles);
  const { residentId } = useLocalSearchParams<{ residentId: string }>();
  const { data: resident } = useResident(residentId);
  const activity = useResidentActivity(residentId);

  if (activity.isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!activity.data) {
    return (
      <LoadErrorState
        message={activity.error?.message ?? 'No se pudo cargar la actividad.'}
        onRetry={() => void activity.refetch()}
      />
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={activity.data}
      keyExtractor={(item) => item.id}
      refreshing={activity.isRefetching}
      onRefresh={() => void activity.refetch()}
      onEndReached={() => loadNextPage(activity)}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>{resident?.fullName ?? 'Residente'}</Text>
          {resident && <Text style={styles.caption}>{resident.email}</Text>}
          <Text style={styles.section}>Actividad reciente</Text>
        </View>
      }
      ListEmptyComponent={<Text style={styles.caption}>Este residente aún no registra avances en tus obras.</Text>}
      ListFooterComponent={activity.isFetchingNextPage ? <ActivityIndicator /> : undefined}
      renderItem={({ item }) => <ResidentActivityCard activity={item} />}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.md },
    header: { gap: spacing.xs, marginBottom: spacing.sm },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    section: { fontSize: fontSize.section, fontWeight: '600', marginTop: spacing.md, color: colors.text },
    caption: { color: colors.muted },
  });
}
