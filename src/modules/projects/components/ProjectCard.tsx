import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectOverviewDetails } from '@/modules/projects/components/ProjectOverviewDetails';
import { Card } from '@/shared/components/Card';
import type { ProjectListItem } from '@/modules/projects/interfaces/project-list.interface';
import type { ProjectOverview } from '@/modules/projects/interfaces/project-overview.interface';

interface ProjectCardProps {
  item: ProjectListItem;
  overview?: ProjectOverview;
  onPress: (id: string) => void;
}

export function ProjectCard({ item, overview, onPress }: ProjectCardProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir obra ${item.name}, ${item.location}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.location}>{item.location}</Text>
        {overview && <ProjectOverviewDetails overview={overview} />}
      </Card>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    pressed: { opacity: 0.75 },
    name: { fontSize: fontSize.bodyLg, fontWeight: '600', marginBottom: spacing.xs, color: colors.text },
    location: { fontSize: fontSize.label, color: colors.muted },
  });
}
