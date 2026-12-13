import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ResidentCard } from '@/modules/residents/components/ResidentCard';
import { useResidents } from '@/modules/residents/hooks/queries/useResidents';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { Fab } from '@/shared/components/Fab';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';

export function ResidentsScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { data: residents, isLoading, isRefetching, error, refetch } = useResidents();

  if (isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!residents) {
    return <LoadErrorState message={error?.message ?? 'No se pudieron cargar los residentes.'} onRetry={() => void refetch()} />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.list}
        data={residents}
        keyExtractor={(resident) => resident.id}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.date}>{new Date().toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            <Text style={styles.title}>Personal</Text>
            <Text style={styles.subtitle}>Residentes con acceso a tus obras</Text>
            <SavedDataNotice error={error} />
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Equipo técnico</Text>
              <Text style={styles.count}>{residents.length} integrantes</Text>
            </View>
          </View>
        }
        ListEmptyComponent={<Text style={styles.caption}>Aún no tienes residentes. Crea el primero.</Text>}
        renderItem={({ item }) => (
          <ResidentCard
            resident={item}
            onPress={(residentId) => router.push({ pathname: '/residents/[residentId]', params: { residentId } })}
          />
        )}
      />
      <Fab label="+ Residente" onPress={() => router.push('/residents/new')} />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    screen: { flex: 1 },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, gap: spacing.md, paddingBottom: spacing.xxxl * 2 },
    header: { gap: spacing.xs, marginBottom: spacing.sm },
    date: { color: colors.muted, fontSize: fontSize.caption, textTransform: 'uppercase', letterSpacing: 1 },
    title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
    subtitle: { color: colors.muted, fontSize: fontSize.body, marginBottom: spacing.md },
    sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.sm },
    sectionTitle: { color: colors.text, fontSize: fontSize.body, fontWeight: '700' },
    count: { color: colors.muted, fontSize: fontSize.caption },
    caption: { color: colors.muted },
  });
}
