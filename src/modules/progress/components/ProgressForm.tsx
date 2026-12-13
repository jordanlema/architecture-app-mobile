import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { toLocalDateString } from '@/lib/calendar-date';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BudgetItemPicker } from '@/modules/progress/components/BudgetItemPicker';
import { OverBudgetWarning } from '@/modules/progress/components/OverBudgetWarning';
import { createProgressFormSchema } from '@/modules/progress/schemas/progress-form.schema';
import { FormDateField } from '@/shared/components/FormDateField';
import { FormTextField } from '@/shared/components/FormTextField';
import type { RecordableItem } from '@/modules/progress/interfaces/recordable-item.interface';
import type { ProgressFormInput, ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';

interface ProgressFormProps {
  items: RecordableItem[];
  defaultValues: ProgressFormInput;
  projectStartDate?: string;
  submitLabel: string;
  isSubmitting: boolean;
  onSubmit: (values: ProgressFormValues) => void;
  children?: ReactNode;
}

export function ProgressForm({
  items, defaultValues, projectStartDate, submitLabel, isSubmitting, onSubmit, children,
}: ProgressFormProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [today] = useState(() => toLocalDateString(new Date()));
  const schema = useMemo(() => createProgressFormSchema({ today, projectStartDate }), [today, projectStartDate]);
  const { control, handleSubmit } = useForm<ProgressFormInput, unknown, ProgressFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const [budgetItemId, quantityText] = useWatch({ control, name: ['budgetItemId', 'quantity'] });
  const selectedItem = items.find((item) => item.id === budgetItemId);
  const quantity = Number(quantityText);
  // El backend permite superar lo presupuestado; el formulario solo avisa.
  const showWarning = selectedItem !== undefined && quantity > 0 && quantity > selectedItem.remainingQuantity;

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="budgetItemId"
        render={({ field, fieldState }) => (
          <BudgetItemPicker items={items} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <FormTextField
        control={control}
        name="quantity"
        label={selectedItem ? `Cantidad (${selectedItem.unit})` : 'Cantidad'}
        keyboardType="decimal-pad"
      />
      {showWarning && selectedItem && (
        <OverBudgetWarning remainingQuantity={selectedItem.remainingQuantity} unit={selectedItem.unit} />
      )}
      <FormDateField control={control} name="recordedDate" label="Fecha" minDate={projectStartDate} maxDate={today} />
      <FormTextField control={control} name="notes" label="Nota (opcional)" multiline />
      {children}
      {isSubmitting ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Pressable onPress={() => void handleSubmit(onSubmit)()} accessibilityRole="button" style={styles.submit}>
          <Text style={styles.submitLabel}>{submitLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.md },
    submit: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    submitLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
  });
}
