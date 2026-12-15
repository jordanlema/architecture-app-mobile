import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatPercent, formatQuantity } from '@/lib/format';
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
  const status = getItemStatus(item.executedQuantity, item.plannedQuantity);

  return (
    <Pressable
      onPress={() => onPress(item.budgetItemId)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <Text style={styles.itemNumber}>{item.code ? `ITEM ${item.code}` : 'RUBRO'}</Text>
        <Text style={[styles.status, styles[STATUS_STYLES[status]]]}>{STATUS_LABELS[status]}</Text>
      </View>
      <Text style={styles.title}>{item.description}</Text>
      <ProgressBar percent={item.progressPercent} tone={item.remainingQuantity <= 0 ? 'complete' : 'active'} />
      <View style={styles.figures}>
        <Text style={styles.caption}>
          {formatQuantity(item.executedQuantity)} / {formatQuantity(item.plannedQuantity)} {item.unit}
        </Text>
        <Text style={[styles.percent, isOver && styles.over]}>{formatPercent(item.progressPercent)}</Text>
      </View>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: { padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, gap: spacing.sm, backgroundColor: colors.surface },
    pressed: { opacity: 0.88 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
    itemNumber: { color: colors.muted, fontSize: fontSize.caption, fontWeight: '600' },
    status: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm, fontSize: fontSize.caption, fontWeight: '600' },
    pending: { color: colors.muted, backgroundColor: colors.track },
    active: { color: colors.primary, backgroundColor: colors.primarySurface },
    complete: { color: colors.success, backgroundColor: colors.successSurface },
    title: { fontSize: fontSize.body, fontWeight: '600', color: colors.text},
    figures: { flexDirection: 'row', justifyContent: 'space-between' },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    percent: { color: colors.text, fontSize: fontSize.caption, fontWeight: '600', fontVariant: ['tabular-nums'] },
    over: { color: colors.danger },
  });
}

type ItemStatus = 'pending' | 'active' | 'complete';

function getItemStatus(executedQuantity: number, plannedQuantity: number): ItemStatus {
  if (plannedQuantity > 0 && executedQuantity >= plannedQuantity) return 'complete';
  if (executedQuantity > 0) return 'active';
  return 'pending';
}

const STATUS_LABELS: Record<ItemStatus, string> = {
  pending: 'Pendiente',
  active: 'En progreso',
  complete: 'Finalizado',
};

const STATUS_STYLES: Record<ItemStatus, ItemStatus> = {
  pending: 'pending',
  active: 'active',
  complete: 'complete',
};
