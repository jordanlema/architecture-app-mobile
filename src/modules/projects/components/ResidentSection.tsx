import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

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
      {resident && !isSaving && (
        <Pressable onPress={onRemove} accessibilityRole="button" style={styles.removeButton}>
          <Text style={styles.removeLabel}>Quitar residente</Text>
        </Pressable>
      )}

      <Text style={styles.subtitle}>{resident ? 'Reemplazar por' : 'Asignar residente'}</Text>
      {isSaving && <ActivityIndicator color={colors.primary} />}
      {!isSaving && availableResidents.length === 0 && (
        <Text style={styles.caption}>No tienes otros residentes. Un residente puede estar a cargo de varias obras.</Text>
      )}
      {!isSaving && availableResidents.map((available) => (
        <View key={available.id} style={styles.row}>
          <View style={styles.names}>
            <Text style={styles.name}>{available.fullName}</Text>
            <Text style={styles.caption}>{available.email}</Text>
          </View>
          <Pressable onPress={() => onAssign(available.id)} accessibilityRole="button" style={styles.assignButton}>
            <Text style={styles.assignLabel}>Asignar</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm, marginTop: spacing.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface },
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
      backgroundColor: colors.surface,
    },
    names: { flex: 1, gap: spacing.xs },
    name: { fontWeight: '600', color: colors.text },
    assignButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.primary },
    assignLabel: { color: colors.onPrimary, fontSize: fontSize.caption, fontWeight: '600' },
    removeButton: { minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.errorBackground },
    removeLabel: { color: colors.errorText, fontSize: fontSize.label, fontWeight: '600' },
  });
}
