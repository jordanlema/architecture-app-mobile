import { FlatList, StyleSheet, Text } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import type { ProjectListItem } from '@/modules/projects/interfaces/project-list.interface';

interface AssignedProjectListProps {
  projects: ProjectListItem[];
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenProject: (id: string) => void;
}

export function AssignedProjectList({ projects, isRefreshing, onRefresh, onOpenProject }: AssignedProjectListProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={projects}
      keyExtractor={(project) => project.id}
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      ListEmptyComponent={<Text style={styles.caption}>Aún no tienes obras asignadas.</Text>}
      renderItem={({ item }) => <ProjectCard item={item} onPress={onOpenProject} />}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    list: { gap: spacing.sm, paddingTop: spacing.sm },
    caption: { color: colors.muted },
  });
}
