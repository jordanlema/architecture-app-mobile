import { StyleSheet, Text, View } from 'react-native';

import { formatQuantity } from '@/lib/format';
import { radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface OverBudgetWarningProps {
  remainingQuantity: number;
  unit: string;
}

export function OverBudgetWarning({ remainingQuantity, unit }: OverBudgetWarningProps) {
  const styles = useThemedStyles(createStyles);
  const remaining = Math.max(remainingQuantity, 0);

  return (
    <View style={styles.box}>
      <Text style={styles.text}>
        Esta cantidad supera lo presupuestado (quedan {formatQuantity(remaining)} {unit}). Puedes
        registrarla, pero el rubro quedará por encima del 100 %.
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    box: { backgroundColor: colors.warningBackground, padding: spacing.md, borderRadius: radius.md },
    text: { color: colors.warningText },
  });
}
