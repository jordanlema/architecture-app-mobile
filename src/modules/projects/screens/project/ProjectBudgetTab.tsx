import { useRouter } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';

import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { spacing } from '@/lib/theme';
import { useBudgetFileStore } from '@/modules/budget/store/budget-file.store';
import { pickBudgetFile } from '@/modules/budget/utils/pick-budget-file';
import { CategoryProgressCard } from '@/modules/progress/components/CategoryProgressCard';
import { EmptyBudget } from '@/modules/projects/components/EmptyBudget';
import type { ProgressSummaryCategory } from '@/modules/progress/interfaces/progress-summary.interface';

interface ProjectBudgetTabProps {
  projectId: string;
  categories: ProgressSummaryCategory[];
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function ProjectBudgetTab({ projectId, categories, isRefreshing, onRefresh }: ProjectBudgetTabProps) {
  const router = useRouter();
  const isArchitect = useSessionStore(selectIsArchitect);
  const setPendingFile = useBudgetFileStore((s) => s.setPendingFile);

  const loadBudget = async () => {
    const file = await pickBudgetFile();
    if (!file) return;
    // El archivo se guarda en el store para evitar que expo-router corrompa la URI al serializarla en la URL.
    setPendingFile(file);
    router.push({ pathname: '/projects/[projectId]/budget', params: { projectId } });
  };

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={categories}
      keyExtractor={(category) => category.id}
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      ListEmptyComponent={
        <EmptyBudget onLoadBudget={isArchitect ? () => void loadBudget() : undefined} />
      }
      renderItem={({ item }) => (
        <CategoryProgressCard
          category={item}
          onOpenItem={(budgetItemId) => router.push(`/projects/${projectId}/items/${budgetItemId}`)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md, paddingBottom: spacing.xxxl * 2 },
});
