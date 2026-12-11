import { Controller } from 'react-hook-form';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';

import { DateField } from '@/shared/components/DateField';

interface FormDateFieldProps<TInput extends FieldValues, TOutput> {
  control: Control<TInput, unknown, TOutput>;
  name: FieldPath<TInput>;
  label: string;
  minDate?: string;
  maxDate?: string;
}

// Conecta un DateField con react-hook-form: valor AAAA-MM-DD, cambios y mensaje de error.
export function FormDateField<TInput extends FieldValues, TOutput>({
  control,
  name,
  ...dateFieldProps
}: FormDateFieldProps<TInput, TOutput>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <DateField
          {...dateFieldProps}
          value={field.value}
          onChange={field.onChange}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
