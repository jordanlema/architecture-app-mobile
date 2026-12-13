import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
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

interface ProjectField {
  name: keyof CreateProjectForm;
  label: string;
  isDate?: boolean;
  inputProps?: Pick<TextInputProps, 'placeholder' | 'keyboardType' | 'autoCapitalize'>;
}

const FIELD_SECTIONS: { title: string; fields: ProjectField[] }[] = [
  {
    title: 'Información general',
    fields: [
      { name: 'name', label: 'Nombre de obra' },
      { name: 'location', label: 'Ubicación' },
      { name: 'client', label: 'Contratante' },
    ],
  },
  {
    title: 'Planificación y presupuesto',
    fields: [
      { name: 'startDate', label: 'Fecha de inicio', isDate: true },
      { name: 'durationDays', label: 'Plazo en días', inputProps: { keyboardType: 'number-pad' } },
      { name: 'totalBudget', label: 'Presupuesto total (USD)', inputProps: { keyboardType: 'decimal-pad' } },
    ],
  },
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
  const renderField = (field: ProjectField) => (
    <View key={field.name} style={styles.fieldColumn}>
      {field.isDate ? (
        <FormDateField control={control} name={field.name} label={field.label} />
      ) : (
        <FormTextField control={control} name={field.name} label={field.label} autoCapitalize="sentences" {...field.inputProps} />
      )}
    </View>
  );

  return (
    <View style={styles.form}>
      {FIELD_SECTIONS.map(({ title, fields }) => {
        const firstRowFields = fields.slice(0, 2);
        const remainingFields = fields.slice(2);

        return (
          <View key={title} style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.fieldRows}>
              <View style={styles.row}>{firstRowFields.map(renderField)}</View>
              {remainingFields.map(renderField)}
            </View>
          </View>
        );
      })}
      {isSaving ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <View style={styles.actions}>
          <Pressable
            onPress={onCancel}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryLabel}>Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryLabel}>Crear proyecto</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.lg },
    section: { gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    sectionTitle: { color: colors.text, fontSize: fontSize.label, fontWeight: '700' },
    fieldRows: { gap: spacing.md },
    row: { flexDirection: 'row', gap: spacing.md },
    fieldColumn: { flex: 1, minWidth: 0 },
    actions: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.xs },
    primaryButton: {
      flex: 1,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.primary,
    },
    primaryLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    pressed: { opacity: 0.86 },
    secondaryButton: {
      flex: 1,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    secondaryLabel: { color: colors.text, fontSize: fontSize.label, fontWeight: '500' },
  });
}
