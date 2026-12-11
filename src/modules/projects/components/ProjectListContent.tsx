import { FlatList, StyleSheet, View } from 'react-native';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import { EmptyState } from '@/shared/components/EmptyState';
import type { ProjectListItem } from '@/modules/projects/interfaces/project-list.interface';
import type { ProjectOverviewIndex } from '@/modules/projects/interfaces/project-overview.interface';
import type { ProjectStatus } from '@/modules/projects/interfaces/project.interface';

interface ProjectListContentProps {
  projects: ProjectListItem[];
  status: ProjectStatus;
  overviews?: ProjectOverviewIndex;
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenProject: (id: string) => void;
}

const EMPTY_MESSAGES: Record<ProjectStatus, string> = {
  in_progress: 'No tienes obras en progreso.',
  completed: 'Aún no hay obras finalizadas.',
};

export function ProjectListContent({
  projects,
  status,
  overviews,
  isRefreshing,
  onRefresh,
  onOpenProject,
}: ProjectListContentProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <FlatList
      data={projects}
      keyExtractor={(project) => project.id}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={<EmptyState message={EMPTY_MESSAGES[status]} />}
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      renderItem={({ item }) => <ProjectCard item={item} overview={overviews?.[item.id]} onPress={onOpenProject} />}
    />
  );
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    list: { paddingBottom: spacing.lg },
    separator: { height: spacing.sm },
  });
}
