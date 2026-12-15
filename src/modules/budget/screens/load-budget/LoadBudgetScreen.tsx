import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BudgetFileError } from '@/modules/budget/components/BudgetFileError';
import { BudgetPreviewReview } from '@/modules/budget/components/BudgetPreviewReview';
import { useBudgetMutations } from '@/modules/budget/hooks/mutations/useBudgetMutations';
import { usePreviewBudget } from '@/modules/budget/hooks/mutations/usePreviewBudget';
import { useBudgetFileStore } from '@/modules/budget/store/budget-file.store';
import { pickBudgetFile } from '@/modules/budget/utils/pick-budget-file';

type LoadBudgetParams = { projectId: string };

export function LoadBudgetScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { projectId } = useLocalSearchParams<LoadBudgetParams>();
  const pendingFile = useBudgetFileStore((s) => s.pendingFile);
  const setPendingFile = useBudgetFileStore((s) => s.setPendingFile);
  const { mutate: previewFile, data: preview, isPending: isPreviewing, error: previewError } =
    usePreviewBudget(projectId);
  const { mutate: createBudget, isPending: isCreating } = useBudgetMutations(projectId).create;

  useEffect(() => {
    if (pendingFile) previewFile(pendingFile);
  }, [pendingFile, previewFile]);

  // Elegir otro archivo actualiza el store y el efecto de arriba vuelve a leerlo.
  const pickAnotherFile = async () => {
    const file = await pickBudgetFile();
    if (!file) return;
    setPendingFile(file);
  };

  if (isPreviewing || (!preview && !previewError && pendingFile)) {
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
        onCancel={() => { setPendingFile(null); router.back(); }}
      />
    );
  }

  return (
    <BudgetPreviewReview
      preview={preview}
      isSaving={isCreating}
      onConfirm={() => createBudget(preview, { onSuccess: () => { setPendingFile(null); router.back(); } })}
      onCancel={() => { setPendingFile(null); router.back(); }}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
    muted: { color: colors.muted },
  });
}
