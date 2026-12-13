import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatItemLabel, formatPercent, formatQuantity } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';
import type { ProgressSummaryItem } from '@/modules/progress/interfaces/progress-summary.interface';

interface ProgressItemRowProps {
  item: ProgressSummaryItem;
  onPress: (budgetItemId: string) => void;
}

export function ProgressItemRow({ item, onPress }: ProgressItemRowProps) {
  const styles = useThemedStyles(createStyles);
  const isOver = item.remainingQuantity < 0;

  return (
    <Pressable
      onPress={() => onPress(item.budgetItemId)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.title}>
        {formatItemLabel(item)}
      </Text>
      <ProgressBar percent={item.progressPercent} tone={item.remainingQuantity <= 0 ? 'complete' : 'active'} />
      <View style={styles.figures}>
        <Text style={styles.caption}>
          {formatQuantity(item.executedQuantity)} / {formatQuantity(item.plannedQuantity)} {item.unit}
        </Text>
        <Text style={[styles.caption, isOver && styles.over]}>{formatPercent(item.progressPercent)}</Text>
      </View>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: { padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, gap: spacing.sm, backgroundColor: colors.surface },
    pressed: { opacity: 0.88 },
    title: { fontWeight: '600', color: colors.text},
    figures: { flexDirection: 'row', justifyContent: 'space-between' },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    over: { color: colors.danger },
  });
}
