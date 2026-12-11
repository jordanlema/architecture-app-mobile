import { useRouter } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';

import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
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
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const isArchitect = useSessionStore(selectIsArchitect);

  const loadBudget = async () => {
    const file = await pickBudgetFile();
    if (file) router.push({ pathname: '/projects/[projectId]/budget', params: { projectId, ...file } });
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

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl * 2 },
  });
}
