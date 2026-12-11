import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BudgetCategoryCard } from '@/modules/budget/components/BudgetCategoryCard';
import type { BudgetPreview } from '@/modules/budget/interfaces/budget-preview.interface';

interface BudgetPreviewReviewProps {
  preview: BudgetPreview;
  isSaving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BudgetPreviewReview({ preview, isSaving, onConfirm, onCancel }: BudgetPreviewReviewProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { summary, warnings, categories } = preview;

  return (
    <ScrollView contentContainerStyle={styles.review}>
      <Text style={styles.title}>Revisar presupuesto</Text>
      <Text style={styles.body}>{summary.categories} categorías · {summary.items} rubros</Text>
      <Text style={styles.total}>Total: {formatMoney(summary.total)}</Text>

      {warnings.length > 0 && (
        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>Advertencias ({warnings.length})</Text>
          {warnings.map((warning, index) => (
            <Text key={index} style={styles.warningText}>• {warning}</Text>
          ))}
        </View>
      )}

      {categories.map((category, index) => (
        <BudgetCategoryCard key={index} category={category} />
      ))}

      {isSaving ? (
        <ActivityIndicator />
      ) : (
        <>
          <Button title="Confirmar y guardar" onPress={onConfirm} />
          <Button title="Cancelar" color={colors.muted} onPress={onCancel} />
        </>
      )}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    review: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.sm },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    total: { fontSize: fontSize.bodyLg, fontWeight: '700', color: colors.text },
    warningBox: { backgroundColor: colors.warningBackground, padding: spacing.md, borderRadius: radius.md, gap: spacing.xs },
    warningTitle: { fontWeight: '600', color: colors.warningText },
    warningText: { color: colors.warningText, fontSize: fontSize.caption },
  });
}
