import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ResidentContact } from '@/modules/residents/interfaces/resident.interface';

interface ResidentSectionProps {
  resident: ResidentContact | null;
  availableResidents: ResidentContact[];
  isSaving: boolean;
  onAssign: (residentId: string) => void;
  onRemove: () => void;
}

export function ResidentSection({ resident, availableResidents, isSaving, onAssign, onRemove }: ResidentSectionProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      <Text style={styles.title}>Residente</Text>
      <Text style={styles.caption}>
        {resident ? `${resident.fullName} · ${resident.email}` : 'La obra aún no tiene residente asignado.'}
      </Text>
      {resident && !isSaving && <Button title="Quitar residente" color={colors.danger} onPress={onRemove} />}

      <Text style={styles.subtitle}>{resident ? 'Reemplazar por' : 'Asignar residente'}</Text>
      {isSaving && <ActivityIndicator />}
      {!isSaving && availableResidents.length === 0 && (
        <Text style={styles.caption}>No tienes otros residentes. Un residente puede estar a cargo de varias obras.</Text>
      )}
      {!isSaving && availableResidents.map((available) => (
        <View key={available.id} style={styles.row}>
          <View style={styles.names}>
            <Text style={styles.name}>{available.fullName}</Text>
            <Text style={styles.caption}>{available.email}</Text>
          </View>
          <Button title="Asignar" onPress={() => onAssign(available.id)} />
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm, marginTop: spacing.lg },
    title: { fontSize: fontSize.section, fontWeight: '600', color: colors.text },
    subtitle: { fontWeight: '600', marginTop: spacing.sm, color: colors.text },
    caption: { color: colors.muted },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
    },
    names: { flex: 1, gap: spacing.xs },
    name: { fontWeight: '600', color: colors.text },
  });
}
