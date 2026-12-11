import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BudgetFileError } from '@/modules/budget/components/BudgetFileError';
import { BudgetPreviewReview } from '@/modules/budget/components/BudgetPreviewReview';
import { useBudgetMutations } from '@/modules/budget/hooks/mutations/useBudgetMutations';
import { usePreviewBudget } from '@/modules/budget/hooks/mutations/usePreviewBudget';
import { pickBudgetFile } from '@/modules/budget/utils/pick-budget-file';

type LoadBudgetParams = { projectId: string; uri?: string; name?: string; mimeType?: string };

export function LoadBudgetScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId, uri, name, mimeType } = useLocalSearchParams<LoadBudgetParams>();
  const { mutate: previewFile, data: preview, isPending: isPreviewing, error: previewError } =
    usePreviewBudget(projectId);
  const { mutate: createBudget, isPending: isCreating } = useBudgetMutations(projectId).create;

  useEffect(() => {
    if (uri && name) previewFile({ uri, name, mimeType });
  }, [uri, name, mimeType, previewFile]);

  // Elegir otro archivo cambia los parámetros de la ruta y el efecto de arriba vuelve a leerlo.
  const pickAnotherFile = async () => {
    const file = await pickBudgetFile();
    if (file) router.setParams({ ...file });
  };

  if (isPreviewing || (!preview && !previewError && uri)) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
        <Text style={styles.muted}>Leyendo archivo…</Text>
      </View>
    );
  }

  if (!preview) {
    return (
      <BudgetFileError
        error={previewError}
        onPickAnother={() => void pickAnotherFile()}
        onCancel={() => router.back()}
      />
    );
  }

  return (
    <BudgetPreviewReview
      preview={preview}
      isSaving={isCreating}
      onConfirm={() => createBudget(preview, { onSuccess: () => router.back() })}
      onCancel={() => router.back()}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
    muted: { color: colors.muted },
  });
}
