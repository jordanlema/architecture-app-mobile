import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { selectIsArchitect, useSessionStore } from '@/lib/session';
import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ExpenseCard } from '@/modules/expenses/components/ExpenseCard';
import { ExpenseSummaryCard } from '@/modules/expenses/components/ExpenseSummaryCard';
import { useReviewExpense } from '@/modules/expenses/hooks/mutations/useReviewExpense';
import { useExpenseSummary } from '@/modules/expenses/hooks/queries/useExpenseSummary';
import { useExpenses } from '@/modules/expenses/hooks/queries/useExpenses';
import { useProjectDetail } from '@/modules/projects/hooks/queries/useProjectDetail';
import type { ProjectDetail } from '@/modules/projects/interfaces/project-detail.interface';
import type { ReviewExpenseInput } from '@/modules/expenses/schemas/expense.schema';
import { LoadErrorState } from '@/shared/components/LoadErrorState';

interface ProjectExpensesTabProps {
  projectId: string;
}

export function ProjectExpensesTab({ projectId }: ProjectExpensesTabProps) {
  const styles = useThemedStyles(createStyles);
  const canReview = useSessionStore(selectIsArchitect);
  const expenses = useExpenses(projectId);
  const summary = useExpenseSummary(projectId);
  const project = useProjectDetail(projectId);
  const review = useReviewExpense(projectId);

  if (expenses.isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!expenses.data) {
    return <LoadErrorState message={expenses.error?.message ?? 'No se pudieron cargar los gastos.'} onRetry={() => void expenses.refetch()} />;
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={expenses.data}
      keyExtractor={(expense) => expense.id}
      refreshing={expenses.isRefetching}
      onRefresh={() => void expenses.refetch()}
      ListHeaderComponent={canReview ? <SummaryHeader isLoading={summary.isLoading} summary={summary.data} project={project.data} /> : <View />}
      ListEmptyComponent={<Text style={styles.empty}>Todavía no hay gastos registrados en esta obra.</Text>}
      renderItem={({ item }) => (
        <ExpenseCard
          expense={item}
          canReview={canReview}
          isReviewing={review.isPending}
          onReview={(expenseId, input: ReviewExpenseInput) => review.mutate({ expenseId, input })}
        />
      )}
    />
  );
}

function SummaryHeader({ isLoading, summary, project }: { isLoading: boolean; summary?: ReturnType<typeof useExpenseSummary>['data']; project?: ProjectDetail }) {
  if (isLoading) return <ActivityIndicator />;
  return summary ? <ExpenseSummaryCard summary={summary} project={project} /> : null;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxxl * 2, gap: spacing.md, flexGrow: 1 },
    empty: { color: colors.muted, textAlign: 'center', marginTop: spacing.xl },
  });
}
