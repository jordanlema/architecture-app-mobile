import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';
import { ProgressItemRow } from '@/modules/progress/components/ProgressItemRow';
import type { ProgressSummaryCategory } from '@/modules/progress/interfaces/progress-summary.interface';

interface CategoryProgressCardProps {
  category: ProgressSummaryCategory;
  onOpenItem: (budgetItemId: string) => void;
}

export function CategoryProgressCard({ category, onOpenItem }: CategoryProgressCardProps) {
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        style={styles.header}
      >
        <View style={styles.titleRow}>
          <Text style={styles.name}>{category.name}</Text>
          <Text style={styles.percent}>{formatPercent(category.progressPercent)} {isOpen ? '▲' : '▼'}</Text>
        </View>
        <ProgressBar percent={category.progressPercent} />
        <Text style={styles.caption}>{category.items.length} rubros</Text>
      </Pressable>
      {isOpen && (
        <View style={styles.items}>
          {category.items.map((item) => (
            <ProgressItemRow key={item.budgetItemId} item={item} onPress={onOpenItem} />
          ))}
        </View>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    header: { padding: spacing.md, gap: spacing.sm },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
    name: { flex: 1, fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text},
    percent: { fontWeight: '600' },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    items: { padding: spacing.sm, gap: spacing.sm },
  });
}
