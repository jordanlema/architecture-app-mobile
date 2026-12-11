import { FlatList, StyleSheet } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import { EmptyState } from '@/shared/components/EmptyState';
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
      ListEmptyComponent={<EmptyState message="Aún no tienes obras asignadas." />}
      renderItem={({ item }) => <ProjectCard item={item} onPress={onOpenProject} />}
    />
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    list: { gap: spacing.sm, paddingTop: spacing.sm },
  });
}
