import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ResidentActivityCard } from '@/modules/residents/components/ResidentActivityCard';
import { ResidentAssignedProjects } from '@/modules/residents/components/ResidentAssignedProjects';
import { useResident } from '@/modules/residents/hooks/queries/useResident';
import { useResidentActivity } from '@/modules/residents/hooks/queries/useResidentActivity';
import { BackButton } from '@/shared/components/BackButton';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { loadNextPage } from '@/shared/utils/load-next-page';

export function ResidentActivityScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { residentId } = useLocalSearchParams<{ residentId: string }>();
  const { data: resident } = useResident(residentId);
  const activity = useResidentActivity(residentId);

  return (
    <View style={styles.screen}>
      <View style={styles.navigationHeader}>
        <BackButton onPress={() => router.back()} />
        <View style={styles.identity}>
          <Text style={styles.title}>{resident?.fullName ?? 'Residente'}</Text>
          {resident && <Text style={styles.caption}>{resident.email}</Text>}
        </View>
      </View>
      {activity.isLoading && <ActivityIndicator style={styles.loader} />}
      {!activity.isLoading && !activity.data && (
        <LoadErrorState
          message={activity.error?.message ?? 'No se pudo cargar la actividad.'}
          onRetry={() => void activity.refetch()}
        />
      )}
      {activity.data && (
        <FlatList
          contentContainerStyle={styles.list}
          data={activity.data}
          keyExtractor={(item) => item.id}
          refreshing={activity.isRefetching}
          onRefresh={() => void activity.refetch()}
          onEndReached={() => loadNextPage(activity)}
          ListHeaderComponent={(
            <View style={styles.listHeader}>
              {resident && <ResidentAssignedProjects projects={resident.projects} onOpenProject={(projectId) => router.push(`/projects/${projectId}`)} />}
              <Text style={styles.section}>Actividad reciente</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>Este residente aún no registra avances en las obras asignadas.</Text>}
          ListFooterComponent={activity.isFetchingNextPage ? <ActivityIndicator /> : undefined}
          renderItem={({ item }) => <ResidentActivityCard activity={item} />}
        />
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1 },
    navigationHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.sm },
    identity: { flex: 1, gap: spacing.xs },
    loader: { flex: 1 },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxxl * 2, gap: spacing.md, flexGrow: 1 },
    listHeader: { gap: spacing.lg },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    section: { fontSize: fontSize.bodyLg, fontWeight: '600', marginTop: spacing.sm, color: colors.text },
    caption: { color: colors.muted },
    empty: { color: colors.muted, paddingVertical: spacing.md },
  });
}
