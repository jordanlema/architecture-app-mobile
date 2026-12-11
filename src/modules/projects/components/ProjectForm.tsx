import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Button, StyleSheet, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { createProjectSchema } from '@/modules/projects/schemas/create-project.schema';
import { FormDateField } from '@/shared/components/FormDateField';
import { FormTextField } from '@/shared/components/FormTextField';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import type { CreateProjectForm } from '@/modules/projects/schemas/create-project.schema';

interface ProjectFormProps {
  isSaving: boolean;
  onSubmit: (payload: CreateProjectPayload) => void;
  onCancel: () => void;
}

const FIELDS: {
  name: keyof CreateProjectForm;
  label: string;
  isDate?: boolean;
  inputProps?: Pick<TextInputProps, 'placeholder' | 'keyboardType' | 'autoCapitalize'>;
}[] = [
  { name: 'name', label: 'Nombre de obra' },
  { name: 'location', label: 'Ubicación' },
  { name: 'client', label: 'Contratante' },
  { name: 'startDate', label: 'Fecha de inicio', isDate: true },
  { name: 'durationDays', label: 'Plazo en días', inputProps: { keyboardType: 'number-pad' } },
  { name: 'totalBudget', label: 'Presupuesto total (USD)', inputProps: { keyboardType: 'decimal-pad' } },
];

const EMPTY_FORM: CreateProjectForm = {
  name: '',
  location: '',
  client: '',
  startDate: '',
  durationDays: '',
  totalBudget: '',
};

export function ProjectForm({ isSaving, onSubmit, onCancel }: ProjectFormProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { control, handleSubmit } = useForm<CreateProjectForm, unknown, CreateProjectPayload>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: EMPTY_FORM,
  });

  return (
    <View style={styles.form}>
      {FIELDS.map(({ name, label, isDate, inputProps }) => (isDate
        ? <FormDateField key={name} control={control} name={name} label={label} />
        : <FormTextField key={name} control={control} name={name} label={label} autoCapitalize="sentences" {...inputProps} />
      ))}
      {isSaving ? (
        <ActivityIndicator />
      ) : (
        <>
          <Button title="Crear proyecto" onPress={() => void handleSubmit(onSubmit)()} />
          <Button title="Cancelar" color={colors.muted} onPress={onCancel} />
        </>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.md },
  });
}
