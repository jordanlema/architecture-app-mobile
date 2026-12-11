import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ActivityIndicator, Button, StyleSheet, View } from 'react-native';

import { spacing } from '@/lib/theme';
import { BudgetItemPicker } from '@/modules/progress/components/BudgetItemPicker';
import { OverBudgetWarning } from '@/modules/progress/components/OverBudgetWarning';
import { createProgressFormSchema } from '@/modules/progress/schemas/progress-form.schema';
import { toLocalDateString } from '@/modules/progress/utils/progress-date';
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
  const schema = useMemo(
    () => createProgressFormSchema({ today: toLocalDateString(new Date()), projectStartDate }),
    [projectStartDate],
  );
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
      <FormTextField control={control} name="recordedDate" label="Fecha" placeholder="AAAA-MM-DD" autoCapitalize="none" />
      <FormTextField control={control} name="notes" label="Nota (opcional)" multiline />
      {children}
      {isSubmitting
        ? <ActivityIndicator />
        : <Button title={submitLabel} onPress={() => void handleSubmit(onSubmit)()} />}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
