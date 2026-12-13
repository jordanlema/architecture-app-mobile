import { StyleSheet, Text, View } from 'react-native';

import { formatMoney, formatPercent } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';

interface FinancialOverviewProps {
  budgetedAmount: number;
  executedAmount: number;
  executedPercent: number;
}

export function FinancialOverview({ budgetedAmount, executedAmount, executedPercent }: FinancialOverviewProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Amount label="Presupuestado" value={formatMoney(budgetedAmount)} />
        <Amount label="Ejecutado" value={formatMoney(executedAmount)} />
      </View>
      <ProgressBar percent={executedPercent} />
      <Text style={styles.caption}>{formatPercent(executedPercent)} del presupuesto ejecutado</Text>
    </View>
  );
}

function Amount({ label, value }: { label: string; value: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.amount}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.primary },
    row: { flexDirection: 'row', gap: spacing.md },
    amount: { flex: 1, gap: spacing.xs },
    value: { fontSize: fontSize.title, fontWeight: '700', color: colors.onPrimary },
    caption: { color: colors.onPrimary, fontSize: fontSize.label, opacity: 0.86 },
  });
}
