import { StyleSheet, Text, View } from 'react-native';

import { formatMoney, formatPercent } from '@/lib/format';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';

interface BudgetProgressProps {
  total: number;
  spent: number;
  percent: number;
}

export function BudgetProgress({ total, spent, percent }: BudgetProgressProps) {
  const styles = useThemedStyles(createStyles);
  const remaining = total - spent;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Ejecución</Text>
        <Text style={styles.value}>{formatPercent(percent)}</Text>
      </View>
      <ProgressBar percent={percent} />
      <View style={styles.textRow}>
        <View style={styles.amount}>
          <Text style={styles.label}>Ejecutado</Text>
          <Text style={styles.value}>{formatMoney(spent)}</Text>
        </View>
        <View style={[styles.amount, styles.rightAmount]}>
          <Text style={styles.label}>Presupuesto</Text>
          <Text style={styles.value}>{formatMoney(total)}</Text>
        </View>
      </View>
      <Text style={styles.label}>Restante: {formatMoney(remaining)}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.sm },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    textRow: { flexDirection: 'row', gap: spacing.md },
    amount: { flex: 1, gap: spacing.xs },
    rightAmount: { alignItems: 'flex-end' },
    label: { fontSize: fontSize.caption, color: colors.muted },
    value: { fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text },
  });
}
