import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatItemLabel, formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { BudgetPreview } from '@/modules/budget/interfaces/budget-preview.interface';

type PreviewCategory = BudgetPreview['categories'][number];

export function BudgetCategoryCard({ category }: { category: PreviewCategory }) {
  const [open, setOpen] = useState(false);
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen((value) => !value)} style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{category.name}</Text>
          <Text style={styles.caption}>{category.items.length} rubros</Text>
        </View>
        <Text style={styles.amount}>
          {formatMoney(category.subtotal)} {open ? '▴' : '▾'}
        </Text>
      </Pressable>

      {open &&
        category.items.map((item, index) => (
          <View key={index} style={styles.item}>
            <Text style={styles.itemName}>{formatItemLabel(item)}</Text>
            <Text style={styles.caption}>
              {item.quantity} {item.unit} · {formatMoney(item.unitPrice)}
            </Text>
            <Text style={styles.itemTotal}>{formatMoney(item.total)}</Text>
          </View>
        ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: spacing.md, backgroundColor: colors.surface },
    headerInfo: { flex: 1 },
    name: { fontWeight: '600', color: colors.text },
    amount: { fontWeight: '600', color: colors.text },
    item: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, gap: 2 },
    itemName: { color: colors.text },
    itemTotal: { fontWeight: '600', alignSelf: 'flex-end', color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}
