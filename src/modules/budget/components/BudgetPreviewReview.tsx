import { ScrollView, StyleSheet, Text } from 'react-native';

import { formatMoney } from '@/lib/format';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BudgetCategoryCard } from '@/modules/budget/components/BudgetCategoryCard';
import type { BudgetPreview } from '@/modules/budget/interfaces/budget-preview.interface';
import { AppButton } from '@/shared/components/AppButton';
import { Banner } from '@/shared/components/Banner';

interface BudgetPreviewReviewProps {
  preview: BudgetPreview;
  isSaving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BudgetPreviewReview({ preview, isSaving, onConfirm, onCancel }: BudgetPreviewReviewProps) {
  const styles = useThemedStyles(createStyles);
  const { summary, warnings, categories } = preview;
  const warningMessage = [`Advertencias (${warnings.length})`, ...warnings.map((warning) => `• ${warning}`)].join('\n');

  return (
    <ScrollView contentContainerStyle={styles.review}>
      <Text style={styles.title}>Revisar presupuesto</Text>
      <Text style={styles.body}>{summary.categories} categorías · {summary.items} rubros</Text>
      <Text style={styles.total}>Total: {formatMoney(summary.total)}</Text>

      {warnings.length > 0 && (
        <Banner tone="warning" message={warningMessage} />
      )}

      {categories.map((category, index) => (
        <BudgetCategoryCard key={index} category={category} />
      ))}

      <AppButton label="Confirmar y guardar" isLoading={isSaving} onPress={onConfirm} />
      <AppButton label="Cancelar" variant="secondary" disabled={isSaving} onPress={onCancel} />
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    review: { padding: spacing.lg, paddingTop: spacing.screenTop, gap: spacing.sm },
    title: { fontSize: fontSize.title, fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    total: { fontSize: fontSize.bodyLg, fontWeight: '700', color: colors.text },
  });
}
