import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Controller } from 'react-hook-form';
import { SymbolView } from 'expo-symbols';
import { z } from 'zod';

import type { Coordinates } from '@/lib/location';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectLocationMap } from '@/modules/projects/components/ProjectLocationMap';
import { TextField } from '@/shared/components/TextField';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import type { CreateProjectForm } from '@/modules/projects/schemas/create-project.schema';
import type { Control } from 'react-hook-form';

const coordinatesMessageSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

interface ProjectLocationPickerProps {
  control: Control<CreateProjectForm, unknown, CreateProjectPayload>;
  coordinates: Coordinates | null;
  isResolvingAddress: boolean;
  message: string | null;
  onSelectCoordinates: (coordinates: Coordinates) => Promise<void>;
  onUseCurrentLocation: () => Promise<Coordinates | null>;
  onManualLocationChange: () => void;
}

export function ProjectLocationPicker({ control, coordinates, isResolvingAddress, message, onSelectCoordinates, onUseCurrentLocation, onManualLocationChange }: ProjectLocationPickerProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<Coordinates | null>(coordinates);
  const [mapInitialCoordinates, setMapInitialCoordinates] = useState<Coordinates | null>(coordinates);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const openPicker = () => {
    setSelectedCoordinates(coordinates);
    setMapInitialCoordinates(coordinates);
    setIsOpen(true);
  };

  const confirmSelection = () => {
    if (!selectedCoordinates) return;
    setIsOpen(false);
    void onSelectCoordinates(selectedCoordinates);
  };

  const handleGetCurrentLocation = async () => {
    setIsGettingLocation(true);
    try {
      const result = await onUseCurrentLocation();
      if (!result) return;
      setSelectedCoordinates(result);
      setIsOpen(false);
    } finally {
      setIsGettingLocation(false);
    }
  };

  const selectMapMessage = (rawMessage: string) => {
    try {
      const result = coordinatesMessageSchema.safeParse(JSON.parse(rawMessage) as unknown);
      if (result.success) setSelectedCoordinates(result.data);
    } catch {}
  };

  return (
    <View style={styles.container}>
      <Controller control={control} name="location" render={({ field, fieldState }) => (
        <TextField
          label="Ubicación"
          value={field.value}
          onBlur={field.onBlur}
          onChangeText={(value) => { field.onChange(value); onManualLocationChange(); }}
          autoCapitalize="sentences"
          error={fieldState.error?.message}
        />
      )} />
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel={coordinates ? 'Cambiar ubicación en el mapa' : 'Elegir ubicación en el mapa'}
        accessibilityHint="Abre el mapa para marcar el lugar de la obra"
        style={({ pressed }) => [styles.mapButton, pressed && styles.pressed]}
      >
        <SymbolView name={{ ios: 'map', android: 'map', web: 'map' }} tintColor={colors.primary} size={16} />
        <Text numberOfLines={1} style={styles.mapButtonLabel}>{coordinates ? 'Cambiar punto' : 'Elegir punto'}</Text>
      </Pressable>
      {isResolvingAddress && <ActivityIndicator color={colors.primary} />}
      {message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
      <Modal visible={isOpen} animationType="slide" onRequestClose={() => setIsOpen(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setIsOpen(false)} accessibilityRole="button" style={styles.closeButton}>
              <Text style={styles.closeLabel}>Cerrar</Text>
            </Pressable>
            <Text style={styles.title}>Ubicación de la obra</Text>
          </View>
          <Text style={styles.instructions}>Toca el mapa para colocar el marcador.</Text>
          {isOpen && <ProjectLocationMap initialCoordinates={mapInitialCoordinates} onMessage={selectMapMessage} />}
          {isGettingLocation && <ActivityIndicator style={styles.loading} color={colors.primary} />}
          <View style={styles.footer}>
            <Text style={styles.attribution}>© OpenStreetMap contributors</Text>
            <Pressable onPress={() => void handleGetCurrentLocation()} accessibilityRole="button" style={styles.currentLocationButton}>
              <Text style={styles.currentLocationLabel}>Usar mi ubicación</Text>
            </Pressable>
            <Pressable
              onPress={confirmSelection}
              disabled={!selectedCoordinates}
              accessibilityRole="button"
              style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed, !selectedCoordinates && styles.disabled]}
            >
              <Text style={styles.confirmLabel}>Confirmar ubicación</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.xs },
    mapButton: { minHeight: 40, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.xs },
    mapButtonLabel: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
    message: { color: colors.muted, fontSize: fontSize.caption },
    modal: { flex: 1, paddingTop: spacing.xxxl, backgroundColor: colors.background },
    modalHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
    closeButton: { minHeight: 44, justifyContent: 'center' },
    closeLabel: { color: colors.primary, fontSize: fontSize.body },
    title: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
    instructions: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: colors.muted },
    loading: { position: 'absolute', top: '50%', alignSelf: 'center' },
    footer: { padding: spacing.md, gap: spacing.sm, backgroundColor: colors.surface },
    attribution: { color: colors.muted, fontSize: fontSize.caption, textAlign: 'right' },
    currentLocationButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    currentLocationLabel: { color: colors.primary, fontSize: fontSize.body, fontWeight: '600' },
    confirmButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    confirmLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    disabled: { opacity: 0.45 },
    pressed: { opacity: 0.82 },
  });
}
