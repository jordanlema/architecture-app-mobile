import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { AppButton } from '@/shared/components/AppButton';
import { Card } from '@/shared/components/Card';
import type { ResidentContact } from '@/modules/residents/interfaces/resident.interface';

interface ResidentSectionProps {
  resident: ResidentContact | null;
  availableResidents: ResidentContact[];
  isSaving: boolean;
  onAssign: (residentId: string) => void;
  onRemove: () => void;
}

export function ResidentSection({ resident, availableResidents, isSaving, onAssign, onRemove }: ResidentSectionProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Residente</Text>
      <Text style={styles.caption}>
        {resident ? `${resident.fullName} · ${resident.email}` : 'La obra aún no tiene residente asignado.'}
      </Text>
      {resident && (
        <AppButton label="Quitar residente" variant="danger" disabled={isSaving} onPress={onRemove} />
      )}

      <Text style={styles.subtitle}>{resident ? 'Reemplazar por' : 'Asignar residente'}</Text>
      {!isSaving && availableResidents.length === 0 && (
        <Text style={styles.caption}>No tienes otros residentes. Un residente puede estar a cargo de varias obras.</Text>
      )}
      {availableResidents.map((available) => (
        <Card key={available.id}>
          <View style={styles.row}>
            <View style={styles.names}>
              <Text style={styles.name}>{available.fullName}</Text>
              <Text style={styles.caption}>{available.email}</Text>
            </View>
            <AppButton label="Asignar" isLoading={isSaving} onPress={() => onAssign(available.id)} />
          </View>
        </Card>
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
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    names: { flex: 1, gap: spacing.xs },
    name: { fontWeight: '600', color: colors.text },
  });
}
