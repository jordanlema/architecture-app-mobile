import { Controller } from 'react-hook-form';
import type { Control } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ProgressSummaryCategory } from '@/modules/progress/interfaces/progress-summary.interface';
import type { CreateExpenseInput, CreateExpensePayload } from '@/modules/expenses/schemas/expense.schema';

interface ExpenseCategoryFieldProps {
  control: Control<CreateExpenseInput, unknown, CreateExpensePayload>;
  categories: ProgressSummaryCategory[];
}

export function ExpenseCategoryField({ control, categories }: ExpenseCategoryFieldProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Controller
      control={control}
      name="categoryId"
      render={({ field, fieldState }) => (
        <View style={styles.field}>
          <Text style={styles.label}>Categoría</Text>
          <View style={styles.options}>
            {categories.map((category) => {
              const isSelected = field.value === category.id;
              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => field.onChange(category.id)}
                  style={[styles.option, isSelected && styles.optionSelected]}
                >
                  <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>{category.name}</Text>
                </Pressable>
              );
            })}
          </View>
          {fieldState.error && <Text style={styles.error}>{fieldState.error.message}</Text>}
        </View>
      )}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    field: { gap: spacing.xs },
    label: { color: colors.text, fontSize: fontSize.caption, fontWeight: '500' },
    options: { gap: spacing.xs },
    option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySurface },
    optionLabel: { color: colors.text, fontSize: fontSize.body },
    optionLabelSelected: { color: colors.primary, fontWeight: '600' },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
