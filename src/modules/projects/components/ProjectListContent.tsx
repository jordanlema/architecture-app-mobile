import { FlatList, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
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
  onRestoreProject: (id: string) => void;
}

const emptyMessages: Record<ProjectStatus, string> = {
  in_progress: 'No tienes obras en progreso.',
  completed: 'Aún no hay obras finalizadas.',
  archived: 'No tienes obras archivadas.',
};

export function ProjectListContent({
  projects,
  status,
  overviews,
  isRefreshing,
  onRefresh,
  onOpenProject,
  onRestoreProject,
}: ProjectListContentProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <FlatList
      data={projects}
      keyExtractor={(project) => project.id}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={<Text style={styles.empty}>{emptyMessages[status]}</Text>}
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      renderItem={({ item }) => (
        <ProjectCard
          item={item}
          overview={overviews?.[item.id]}
          onPress={onOpenProject}
          onRestore={onRestoreProject}
        />
      )}
    />
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    list: { paddingBottom: spacing.xl },
    separator: { height: spacing.md },
    empty: { color: colors.muted, textAlign: 'center', marginTop: spacing.xxl, fontSize: fontSize.body },
  });
}
