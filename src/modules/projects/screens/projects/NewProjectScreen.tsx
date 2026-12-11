import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { notifyLocal } from '@/lib/notifications';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectForm } from '@/modules/projects/components/ProjectForm';
import { useCreateProject } from '@/modules/projects/hooks/mutations/useCreateProject';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import { Screen } from '@/shared/components/Screen';

export function NewProjectScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { mutate, isPending, error } = useCreateProject();

  const create = (payload: CreateProjectPayload) =>
    mutate(payload, {
      onSuccess: (res) => {
        void notifyLocal('Obra creada', `Se registró «${payload.name}» correctamente.`);
        router.replace(`/projects/${res.data.id}`);
      },
    });

  return (
    <Screen variant="full">
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Nuevo proyecto</Text>
        <ProjectForm isSaving={isPending} onSubmit={create} onCancel={() => router.back()} />
        {error && <Text style={styles.error}>{error.message}</Text>}
      </ScrollView>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    inner: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.md },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
    error: { color: colors.danger, fontSize: fontSize.body },
  });
}
