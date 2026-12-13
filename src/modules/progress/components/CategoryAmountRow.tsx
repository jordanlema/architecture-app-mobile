import { StyleSheet, Text, View } from 'react-native';

import { formatMoney, formatPercent } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';
import type { FinancialCategory } from '@/modules/progress/interfaces/financial-summary.interface';

interface CategoryAmountRowProps {
  category: FinancialCategory;
}

export function CategoryAmountRow({ category }: CategoryAmountRowProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.row}>
      <View style={styles.titleRow}>
        <Text style={styles.name}>{category.name}</Text>
        <Text style={styles.percent}>{formatPercent(category.executedPercent)}</Text>
      </View>
      <ProgressBar percent={category.executedPercent} />
      <Text style={styles.caption}>
        {formatMoney(category.executedAmount)} de {formatMoney(category.budgetedAmount)}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      gap: spacing.xs,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
    name: { flex: 1, fontWeight: '600', color: colors.text},
    percent: { fontWeight: '600' },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}
