import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import type { Coordinates } from '@/lib/location';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { createProjectSchema } from '@/modules/projects/schemas/create-project.schema';
import { ProjectLocationPicker } from '@/modules/projects/components/ProjectLocationPicker';
import { FormDateField } from '@/shared/components/FormDateField';
import { FormTextField } from '@/shared/components/FormTextField';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import type { CreateProjectForm } from '@/modules/projects/schemas/create-project.schema';
import type { CurrentProjectLocationResult } from '@/modules/projects/services/project-location.service';

interface ProjectFormProps {
  isSaving: boolean;
  defaultValues?: CreateProjectForm;
  submitLabel?: string;
  onSubmit: (payload: CreateProjectPayload) => void;
  onCancel: () => void;
  onResolveAddress: (coordinates: Coordinates) => Promise<string | null>;
  onGetCurrentLocation: () => Promise<CurrentProjectLocationResult>;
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
  latitude: null,
  longitude: null,
};

export function ProjectForm({ isSaving, defaultValues, submitLabel = 'Crear proyecto', onSubmit, onCancel, onResolveAddress, onGetCurrentLocation }: ProjectFormProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const { control, handleSubmit, setValue } = useForm<CreateProjectForm, unknown, CreateProjectPayload>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: defaultValues ?? EMPTY_FORM,
  });
  const latitude = useWatch({ control, name: 'latitude' });
  const longitude = useWatch({ control, name: 'longitude' });
  const coordinates = latitude !== null && longitude !== null ? { latitude, longitude } : null;

  const selectCoordinates = async (selected: Coordinates) => {
    setValue('latitude', selected.latitude, { shouldValidate: true });
    setValue('longitude', selected.longitude, { shouldValidate: true });
    setLocationMessage(null);
    setIsResolvingAddress(true);
    const address = await onResolveAddress(selected);
    setIsResolvingAddress(false);
    setLocationMessage(address ? null : 'No se encontró la dirección; puedes escribirla.');
    if (address) setValue('location', address, { shouldValidate: true });
  };

  const useCurrentLocation = async () => {
    const result = await onGetCurrentLocation();
    if (result.status === 'captured') {
      setValue('latitude', result.coordinates.latitude, { shouldValidate: true });
      setValue('longitude', result.coordinates.longitude, { shouldValidate: true });
      if (result.address) setValue('location', result.address, { shouldValidate: true });
      setLocationMessage(result.address ? null : 'Punto guardado; escribe la dirección si hace falta.');
      return result.coordinates;
    }
    setLocationMessage(result.status === 'denied' ? 'Permite la ubicación o marca un punto en el mapa.' : 'No se obtuvo ubicación; marca un punto en el mapa.');
    return null;
  };

  const clearCoordinatesForManualLocation = () => {
    if (!coordinates) return;
    setValue('latitude', null, { shouldValidate: true });
    setValue('longitude', null, { shouldValidate: true });
    setLocationMessage(null);
  };
  const renderField = (field: ProjectField) => (
    <View key={field.name} style={styles.fieldColumn}>
      {field.isDate ? (
        <FormDateField control={control} name={field.name} label={field.label} />
      ) : field.name === 'location' ? (
        <ProjectLocationPicker
          control={control}
          coordinates={coordinates}
          isResolvingAddress={isResolvingAddress}
          message={locationMessage}
          onSelectCoordinates={selectCoordinates}
          onUseCurrentLocation={useCurrentLocation}
          onManualLocationChange={clearCoordinatesForManualLocation}
        />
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
            <Text style={styles.primaryLabel}>{submitLabel}</Text>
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
