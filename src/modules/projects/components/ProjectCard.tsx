import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectOverviewDetails } from '@/modules/projects/components/ProjectOverviewDetails';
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
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.location}>{item.location}</Text>
      {overview && <ProjectOverviewDetails overview={overview} />}
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    cardPressed: {
      opacity: 0.75,
    },
    name: {
      fontSize: fontSize.bodyLg,
      fontWeight: '600',
      marginBottom: spacing.xs,
      color: colors.text,
    },
    location: {
      fontSize: fontSize.label,
      color: colors.muted,
    },
  });
}
