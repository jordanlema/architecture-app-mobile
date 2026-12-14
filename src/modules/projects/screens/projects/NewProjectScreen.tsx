import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useProjectLocation } from '@/modules/projects/hooks/useProjectLocation';
import { notifyLocal } from '@/lib/notifications';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectForm } from '@/modules/projects/components/ProjectForm';
import { useCreateProject } from '@/modules/projects/hooks/mutations/useCreateProject';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import { BackButton } from '@/shared/components/BackButton';

export function NewProjectScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { mutate, isPending, error } = useCreateProject();
  const { getCurrentLocation, resolveAddress } = useProjectLocation();

  const create = (payload: CreateProjectPayload) =>
    mutate(payload, {
      onSuccess: (res) => {
        void notifyLocal('Obra creada', `Se registró «${payload.name}» correctamente.`);
        router.replace(`/projects/${res.data.id}`);
      },
    });

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <Text style={styles.title}>Nueva obra</Text>
      </View>
      <ProjectForm
        isSaving={isPending}
        onSubmit={create}
        onCancel={() => router.back()}
        onResolveAddress={resolveAddress}
        onGetCurrentLocation={getCurrentLocation}
      />
      {error && <Text style={styles.error}>{error.message}</Text>}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    error: { color: colors.danger },
  });
}
