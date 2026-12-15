import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProjectOverviewDetails } from '@/modules/projects/components/ProjectOverviewDetails';
import type { ProjectListItem } from '@/modules/projects/interfaces/project-list.interface';
import type { ProjectOverview } from '@/modules/projects/interfaces/project-overview.interface';

interface ProjectCardProps {
  item: ProjectListItem;
  overview?: ProjectOverview;
  onPress: (id: string) => void;
  onRestore?: (id: string) => void;
}

export function ProjectCard({ item, overview, onPress, onRestore }: ProjectCardProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const isComplete = item.status === 'completed';
  const isArchived = item.status === 'archived';
  const statusLabel = isArchived ? 'Archivada' : isComplete ? 'Finalizada' : 'En progreso';

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => !isArchived && onPress(item.id)}
        accessibilityRole={isArchived ? undefined : 'button'}
        accessibilityLabel={isArchived ? undefined : `Abrir obra ${item.name}, ${item.location}, ${statusLabel.toLowerCase()}`}
        accessibilityState={isArchived ? { disabled: true } : undefined}
        style={({ pressed }) => [styles.content, pressed && !isArchived && styles.cardPressed]}
      >
        <View style={styles.heading}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          {!isArchived && <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={colors.muted} size={16} />}
        </View>
        <View style={styles.metadata}>
          <SymbolView name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} tintColor={colors.muted} size={14} />
          <Text style={styles.location} numberOfLines={1}>{item.location}</Text>
        </View>
        <View style={[styles.status, isComplete ? styles.completedStatus : styles.activeStatus]}>
          <Text style={[styles.statusLabel, isComplete ? styles.completedLabel : styles.activeLabel]}>{statusLabel}</Text>
        </View>
        {overview && !isArchived && (
          <ProjectOverviewDetails
            overview={overview}
            progressTone={isComplete ? 'complete' : 'active'}
          />
        )}
      </Pressable>
      {isArchived && onRestore && (
        <Pressable
          onPress={() => onRestore(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Restaurar obra ${item.name}`}
          style={({ pressed }) => [styles.restoreButton, pressed && styles.cardPressed]}
        >
          <Text style={styles.restoreLabel}>Restaurar obra</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      gap: spacing.xs,
    },
    content: { gap: spacing.xs },
    restoreButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: spacing.xs, borderRadius: radius.sm, backgroundColor: colors.primarySurface },
    restoreLabel: { color: colors.primary, fontSize: fontSize.label, fontWeight: '600' },
    cardPressed: {
      opacity: 0.88,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    metadata: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    name: {
      flex: 1,
      fontSize: fontSize.body,
      fontWeight: '600',
      color: colors.text,
    },
    location: {
      fontSize: fontSize.label,
      color: colors.muted,
      flex: 1,
    },
    status: {
      alignSelf: 'flex-start',
      borderRadius: radius.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    activeStatus: { backgroundColor: colors.primarySurface },
    completedStatus: { backgroundColor: colors.successSurface },
    statusLabel: { fontSize: fontSize.caption, fontWeight: '500' },
    activeLabel: { color: colors.primary },
    completedLabel: { color: colors.success },
  });
}
