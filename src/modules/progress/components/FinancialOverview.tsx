import { StyleSheet, Text, View } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BudgetProgress } from '@/modules/budget/components/BudgetProgress';

interface FinancialOverviewProps {
  budgetedAmount: number;
  executedAmount: number;
  executedPercent: number;
}

export function FinancialOverview({ budgetedAmount, executedAmount, executedPercent }: FinancialOverviewProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <BudgetProgress total={budgetedAmount} spent={executedAmount} percent={executedPercent} />
    </View>
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({ container: { gap: spacing.sm } });
}
