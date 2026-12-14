import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { toLocalDateString } from '@/lib/calendar-date';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { INCIDENT_UNITS } from '@/modules/incidents/constants/incident.constants';
import { createIncidentSchema } from '@/modules/incidents/schemas/incident.schema';
import type { CreateIncidentInput, CreateIncidentPayload } from '@/modules/incidents/schemas/incident.schema';
import { FormDateField } from '@/shared/components/FormDateField';
import { FormTextField } from '@/shared/components/FormTextField';
import { ChipSelect } from '@/shared/components/ChipSelect';

const UNIT_OPTIONS = INCIDENT_UNITS.map((value) => ({ value, label: value }));

interface IncidentFormProps {
  projectStartDate?: string;
  isSubmitting: boolean;
  onSubmit: (input: CreateIncidentPayload) => void;
}

export function IncidentForm({ projectStartDate, isSubmitting, onSubmit }: IncidentFormProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const today = toLocalDateString(new Date());
  const { control, handleSubmit } = useForm<CreateIncidentInput, unknown, CreateIncidentPayload>({
    resolver: zodResolver(createIncidentSchema),
    defaultValues: { title: '', reason: '', discoveredAt: today, proposedCategory: '', proposedDescription: '', unit: 'm2', quantity: '' },
  });
  return (
    <View style={styles.form}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Imprevisto</Text>
        <Text style={styles.sectionDescription}>Registra qué ocurrió y cuándo se detectó.</Text>
        <FormTextField control={control} name="title" label="Nombre del imprevisto" maxLength={160} />
        <FormTextField control={control} name="reason" label="Qué ocurrió" multiline maxLength={2000} />
        <FormDateField control={control} name="discoveredAt" label="Fecha en que se detectó" minDate={projectStartDate} maxDate={today} />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rubro propuesto</Text>
        <Text style={styles.sectionDescription}>El arquitecto revisará el costo antes de incorporarlo.</Text>
        <FormTextField control={control} name="proposedCategory" label="Categoría del presupuesto" maxLength={120} />
        <FormTextField control={control} name="proposedDescription" label="Nuevo rubro" maxLength={240} />
        <Controller control={control} name="unit" render={({ field, fieldState }) => (
          <View style={styles.unitField}>
            <Text style={styles.label}>Unidad</Text>
            <ChipSelect placeholder="Selecciona unidad" options={UNIT_OPTIONS} value={field.value} onChange={(value) => field.onChange(value ?? '')} />
            {fieldState.error && <Text style={styles.error}>{fieldState.error.message}</Text>}
          </View>
        )} />
        <FormTextField control={control} name="quantity" label="Cantidad estimada" keyboardType="decimal-pad" />
      </View>
      {isSubmitting ? <ActivityIndicator color={colors.primary} /> : (
        <Pressable onPress={() => void handleSubmit(onSubmit)()} accessibilityRole="button" style={styles.submit}>
          <Text style={styles.submitLabel}>Registrar imprevisto</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.md },
    section: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { color: colors.text, fontSize: fontSize.bodyLg, fontWeight: '700' },
    sectionDescription: { color: colors.muted, fontSize: fontSize.caption },
    unitField: { gap: spacing.xs },
    label: { color: colors.text, fontSize: fontSize.caption, fontWeight: '500' },
    error: { color: colors.danger, fontSize: fontSize.caption },
    submit: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    submitLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
  });
}
