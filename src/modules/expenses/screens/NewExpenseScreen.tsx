import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { toLocalDateString } from '@/lib/calendar-date';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { useCreateExpense } from '@/modules/expenses/hooks/mutations/useCreateExpense';
import { ExpenseCategoryField } from '@/modules/expenses/components/ExpenseCategoryField';
import { createExpenseSchema } from '@/modules/expenses/schemas/expense.schema';
import type { CreateExpenseInput, CreateExpensePayload } from '@/modules/expenses/schemas/expense.schema';
import { useProgressSummary } from '@/modules/progress/hooks/queries/useProgressSummary';
import { BackButton } from '@/shared/components/BackButton';
import { FormDateField } from '@/shared/components/FormDateField';
import { FormTextField } from '@/shared/components/FormTextField';
import { LoadErrorState } from '@/shared/components/LoadErrorState';

const INITIAL_VALUES: CreateExpenseInput = {
  categoryId: '', description: '', vendor: '', amount: '', spentAt: toLocalDateString(new Date()),
};

export function NewExpenseScreen() {
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [today] = useState(() => toLocalDateString(new Date()));
  const summary = useProgressSummary(projectId);
  const mutation = useCreateExpense(projectId);
  const startDate = summary.data?.project.startDate ?? today;
  const schema = useMemo(() => createExpenseSchema({ today, projectStartDate: startDate }), [today, startDate]);
  const { control, handleSubmit } = useForm<CreateExpenseInput, unknown, CreateExpensePayload>({
    resolver: zodResolver(schema),
    defaultValues: INITIAL_VALUES,
  });

  if (summary.isLoading) return <ActivityIndicator style={styles.loader} />;
  if (!summary.data) {
    return <LoadErrorState message={summary.error?.message ?? 'No se pudo cargar el presupuesto de la obra.'} onRetry={() => void summary.refetch()} onBack={() => router.back()} />;
  }

  const submit = (input: CreateExpensePayload) => mutation.mutate(input, { onSuccess: () => router.back() });
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}><BackButton onPress={() => router.back()} /><Text style={styles.title}>Registrar gasto</Text></View>
      {summary.data.categories.length === 0 ? (
        <Text style={styles.empty}>Carga el presupuesto de la obra antes de registrar gastos.</Text>
      ) : (
        <>
          <ExpenseCategoryField control={control} categories={summary.data.categories} />
          <FormTextField control={control} name="description" label="Descripción" maxLength={240} placeholder="Ej. Compra de cemento" />
          <FormTextField control={control} name="vendor" label="Proveedor (opcional)" maxLength={180} />
          <FormTextField control={control} name="amount" label="Monto (USD)" keyboardType="decimal-pad" />
          <FormDateField control={control} name="spentAt" label="Fecha del gasto" minDate={startDate} maxDate={today} />
          {mutation.isPending ? <ActivityIndicator color={colors.primary} /> : (
            <Pressable accessibilityRole="button" onPress={() => void handleSubmit(submit)()} style={styles.submit}>
              <Text style={styles.submitLabel}>Guardar gasto</Text>
            </Pressable>
          )}
        </>
      )}
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.cancel}>
        <Text style={styles.cancelLabel}>Cancelar</Text>
      </Pressable>
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
    container: { padding: spacing.lg, gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
    empty: { color: colors.muted, fontSize: fontSize.body },
    submit: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    submitLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    cancel: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    cancelLabel: { color: colors.text, fontSize: fontSize.label },
  });
}
