import { StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ExpenseSummary } from '@/modules/expenses/schemas/expense.schema';
import type { ProjectDetail } from '@/modules/projects/interfaces/project-detail.interface';

export function ExpenseSummaryCard({ summary, project }: { summary: ExpenseSummary; project?: ProjectDetail }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gastos aprobados</Text>
      <Text style={styles.total}>{formatMoney(summary.approvedTotal)}</Text>
      <Text style={styles.pending}>{summary.pendingCount} pendientes de revisión</Text>
      {project && <View style={styles.budgetSummary}>
        <Text style={styles.budgetTitle}>Presupuesto de obra</Text>
        <Text style={styles.budgetLine}>Contrato base: {formatMoney(project.totalBudget)}</Text>
        {project.budget.approvedIncidentAdditions > 0 && <Text style={styles.budgetLine}>Monto actualizado: {formatMoney(project.revisedContractBudget ?? project.totalBudget + project.budget.approvedIncidentAdditions)}</Text>}
        <Text style={styles.budgetLine}>Presupuesto vigente: {formatMoney(project.budget.total)}</Text>
        {project.budget.approvedIncidentAdditions > 0 && <Text style={styles.budgetLine}>Imprevistos aprobados: {formatMoney(project.budget.approvedIncidentAdditions)}</Text>}
      </View>}
      {summary.categories.map((category) => (
        <View key={category.category} style={styles.category}>
          <Text style={styles.categoryName}>{category.category}</Text>
          <Text style={styles.categoryAmount}>{formatMoney(category.amount)}</Text>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { padding: spacing.md, gap: spacing.sm, borderRadius: radius.md, backgroundColor: colors.primary },
    title: { color: colors.onPrimary, fontSize: fontSize.caption },
    total: { color: colors.onPrimary, fontSize: fontSize.title, fontWeight: '700' },
    pending: { color: colors.onPrimary, fontSize: fontSize.caption },
    budgetSummary: { gap: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.onPrimary },
    budgetTitle: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '700' },
    budgetLine: { color: colors.onPrimary, fontSize: fontSize.caption },
    category: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.onPrimary, paddingTop: spacing.xs },
    categoryName: { color: colors.onPrimary, fontSize: fontSize.caption },
    categoryAmount: { color: colors.onPrimary, fontSize: fontSize.caption, fontWeight: '600' },
  });
}
