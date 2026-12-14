import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import { IncidentForm } from '@/modules/incidents/components/IncidentForm';
import { useCreateIncident } from '@/modules/incidents/hooks/mutations/useCreateIncident';
import { useProjectStartDate } from '@/modules/progress/hooks/queries/useProjectStartDate';
import { BackButton } from '@/shared/components/BackButton';

export function NewIncidentScreen() {
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const projectStartDate = useProjectStartDate(projectId);
  const createIncident = useCreateIncident(projectId);
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}><BackButton onPress={() => router.back()} /><Text style={styles.title}>Registrar imprevisto</Text></View>
      <Text style={styles.description}>Describe el cambio detectado y el rubro que se propone agregar a la planificación. El arquitecto revisará su incorporación y precio.</Text>
      <IncidentForm
        projectStartDate={projectStartDate}
        isSubmitting={createIncident.isPending}
        photos={photos}
        onPhotosChange={setPhotos}
        onSubmit={(input) => createIncident.mutate(
          { input, photos },
          { onSuccess: () => router.back() },
        )}
      />
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { flex: 1, fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    description: { color: colors.muted },
  });
}
