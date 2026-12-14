import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { Resident } from '@/modules/residents/interfaces/resident.interface';

interface ResidentAssignedProjectsProps {
  projects: Resident['projects'];
  onOpenProject: (projectId: string) => void;
}

export function ResidentAssignedProjects({ projects, onOpenProject }: ResidentAssignedProjectsProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      <Text style={styles.title}>Obras asignadas</Text>
      {projects.length === 0 ? (
        <Text style={styles.empty}>Aún no tiene obras. Asígnale una desde la información de una obra.</Text>
      ) : projects.map((project) => (
        <Pressable key={project.id} accessibilityRole="button" onPress={() => onOpenProject(project.id)} style={styles.project}>
          <Text style={styles.projectName}>{project.name}</Text>
          <Text style={styles.open}>Ver obra</Text>
        </Pressable>
      ))}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm },
    title: { fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text },
    empty: { color: colors.muted, paddingVertical: spacing.xs },
    project: { minHeight: 52, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    projectName: { flex: 1, color: colors.text, fontWeight: '600' },
    open: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
  });
}
