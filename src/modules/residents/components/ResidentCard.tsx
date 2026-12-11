import { Pressable, StyleSheet, Text } from 'react-native';

import { formatDateTime } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { Resident } from '@/modules/residents/interfaces/resident.interface';

interface ResidentCardProps {
  resident: Resident;
  onPress: (residentId: string) => void;
}

export function ResidentCard({ resident, onPress }: ResidentCardProps) {
  const styles = useThemedStyles(createStyles);
  const projectNames = resident.projects.map((project) => project.name).join(', ');

  return (
    <Pressable onPress={() => onPress(resident.id)} style={styles.card} accessibilityRole="button">
      <Text style={styles.name}>{resident.fullName}</Text>
      <Text style={styles.caption}>{resident.email}</Text>
      <Text style={styles.body}>{projectNames ? `Obras: ${projectNames}` : 'Sin obra asignada'}</Text>
      <Text style={styles.caption}>
        {resident.lastProgressAt ? `Último avance: ${formatDateTime(resident.lastProgressAt)}` : 'Sin avances registrados'}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      gap: spacing.xs,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    name: { fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}
