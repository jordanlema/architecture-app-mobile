import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCalendarDate, formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { Expense, ReviewExpenseInput } from '@/modules/expenses/schemas/expense.schema';
import { reviewExpenseSchema } from '@/modules/expenses/schemas/expense.schema';
import { TextField } from '@/shared/components/TextField';

interface ExpenseCardProps {
  expense: Expense;
  canReview: boolean;
  isReviewing: boolean;
  onReview: (expenseId: string, input: ReviewExpenseInput) => void;
}

export function ExpenseCard({ expense, canReview, isReviewing, onReview }: ExpenseCardProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [observation, setObservation] = useState('');
  const [error, setError] = useState<string>();
  const isPending = expense.status === 'pending';
  const submit = (decision: 'approved' | 'rejected') => {
    const result = reviewExpenseSchema.safeParse({ decision, observation });
    if (!result.success) {
      setError(result.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    onReview(expense.id, result.data);
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.category}>{expense.category.name}</Text>
        <Text style={[styles.status, styles[STATUS_STYLES[expense.status]]]}>{STATUS_LABELS[expense.status]}</Text>
      </View>
      <Text style={styles.description}>{expense.description}</Text>
      {expense.vendor && <Text style={styles.muted}>{expense.vendor}</Text>}
      <View style={styles.bottomRow}>
        <Text style={styles.amount}>{formatMoney(expense.amount)}</Text>
        <Text style={styles.muted}>{formatCalendarDate(expense.spentAt)}</Text>
      </View>
      {expense.createdBy && <Text style={styles.muted}>Registrado por {expense.createdBy.fullName}</Text>}
      {expense.reviewObservation && <Text style={styles.observation}>Observación: {expense.reviewObservation}</Text>}
      {canReview && isPending && (
        <View style={styles.review}>
          <TextField
            label="Motivo si se rechaza"
            value={observation}
            onChangeText={setObservation}
            maxLength={2000}
            multiline
            error={error}
          />
          {isReviewing ? <ActivityIndicator color={colors.primary} /> : (
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={() => submit('rejected')} style={styles.rejectButton}>
                <Text style={styles.rejectLabel}>Rechazar</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => submit('approved')} style={styles.approveButton}>
                <Text style={styles.approveLabel}>Aprobar</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { padding: spacing.md, gap: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
    category: { color: colors.muted, fontSize: fontSize.caption, fontWeight: '600' },
    description: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
    muted: { color: colors.muted, fontSize: fontSize.caption },
    bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    amount: { color: colors.text, fontSize: fontSize.bodyLg, fontWeight: '700' },
    status: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm, fontSize: fontSize.caption, fontWeight: '600' },
    pending: { backgroundColor: colors.warningBackground, color: colors.warningText },
    approved: { backgroundColor: colors.successSurface, color: colors.success },
    rejected: { backgroundColor: colors.errorBackground, color: colors.errorText },
    observation: { color: colors.warningText, fontSize: fontSize.caption },
    review: { gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
    actions: { flexDirection: 'row', gap: spacing.sm },
    rejectButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
    rejectLabel: { color: colors.text, fontWeight: '600' },
    approveButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    approveLabel: { color: colors.onPrimary, fontWeight: '600' },
  });
}

const STATUS_LABELS = { pending: 'Pendiente', approved: 'Aprobado', rejected: 'Rechazado' } as const;
const STATUS_STYLES = { pending: 'pending', approved: 'approved', rejected: 'rejected' } as const;
