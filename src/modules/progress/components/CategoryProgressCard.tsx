import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/format';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';
import { ProgressItemRow } from '@/modules/progress/components/ProgressItemRow';
import type { ProgressSummaryCategory } from '@/modules/progress/interfaces/progress-summary.interface';

interface CategoryProgressCardProps {
  category: ProgressSummaryCategory;
  onOpenItem: (budgetItemId: string) => void;
}

export function CategoryProgressCard({ category, onOpenItem }: CategoryProgressCardProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);
  const progressTone = category.progressPercent >= FULL_PERCENT ? 'complete' : 'active';

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityLabel={`${category.name}, ${formatPercent(category.progressPercent)}, ${category.items.length} rubros`}
        accessibilityState={{ expanded: isOpen }}
        style={styles.header}
      >
        <View style={styles.titleRow}>
          <Text style={styles.name}>{category.name}</Text>
          <View style={styles.percentGroup}>
            <Text style={styles.percent}>{formatPercent(category.progressPercent)}</Text>
            <SymbolView
              name={
                isOpen
                  ? { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' }
                  : { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
              }
              tintColor={colors.muted}
              size={16}
            />
          </View>
        </View>
        <ProgressBar percent={category.progressPercent} tone={progressTone} />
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

const FULL_PERCENT = 100;

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden' },
    header: { minHeight: 48, padding: spacing.md, gap: spacing.sm, backgroundColor: colors.surface },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
    name: { flex: 1, fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text},
    percent: { color: colors.text, fontWeight: '600', fontVariant: ['tabular-nums'] },
    percentGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    items: { padding: spacing.sm, gap: spacing.sm },
  });
}
