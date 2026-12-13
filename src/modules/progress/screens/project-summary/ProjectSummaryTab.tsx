import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/lib/theme';
import { CategoryAmountRow } from '@/modules/progress/components/CategoryAmountRow';
import { FinancialOverview } from '@/modules/progress/components/FinancialOverview';
import { SummarySection } from '@/modules/progress/components/SummarySection';
import { useFinancialSummary } from '@/modules/progress/hooks/queries/useFinancialSummary';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { SavedDataNotice } from '@/shared/components/SavedDataNotice';

interface ProjectSummaryTabProps {
  projectId: string;
}

export function ProjectSummaryTab({ projectId }: ProjectSummaryTabProps) {
  const { data: summary, isLoading, isRefetching, error, refetch } = useFinancialSummary(projectId);

  if (isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!summary) {
    return <LoadErrorState message={error?.message ?? 'No se pudo cargar el resumen.'} onRetry={() => void refetch()} />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}
    >
      <SavedDataNotice error={error} />
      <SummarySection title="Ejecución económica">
        <FinancialOverview
          budgetedAmount={summary.budgetedAmount}
          executedAmount={summary.executedAmount}
          executedPercent={summary.executedPercent}
        />
      </SummarySection>
      <SummarySection title="Por categoría">
        {summary.categories.map((category) => <CategoryAmountRow key={category.id} category={category} />)}
      </SummarySection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md, paddingBottom: spacing.xxxl * 2 },
});
