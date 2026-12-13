import { StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ExpenseSummary } from '@/modules/expenses/schemas/expense.schema';

export function ExpenseSummaryCard({ summary }: { summary: ExpenseSummary }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gastos aprobados</Text>
      <Text style={styles.total}>{formatMoney(summary.approvedTotal)}</Text>
      <Text style={styles.pending}>{summary.pendingCount} pendientes de revisión</Text>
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
    category: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.onPrimary, paddingTop: spacing.xs },
    categoryName: { color: colors.onPrimary, fontSize: fontSize.caption },
    categoryAmount: { color: colors.onPrimary, fontSize: fontSize.caption, fontWeight: '600' },
  });
}
