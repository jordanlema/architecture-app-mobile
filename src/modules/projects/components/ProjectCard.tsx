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
}

export function ProjectCard({ item, overview, onPress }: ProjectCardProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const isComplete = item.status === 'completed';
  const statusLabel = isComplete ? 'Finalizada' : 'En progreso';

  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir obra ${item.name}, ${item.location}, ${statusLabel.toLowerCase()}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.heading}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={colors.muted} size={16} />
      </View>
      <View style={styles.metadata}>
        <SymbolView name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} tintColor={colors.muted} size={14} />
        <Text style={styles.location} numberOfLines={1}>{item.location}</Text>
      </View>
      <View style={[styles.status, isComplete ? styles.completedStatus : styles.activeStatus]}>
        <Text style={[styles.statusLabel, isComplete ? styles.completedLabel : styles.activeLabel]}>{statusLabel}</Text>
      </View>
      {overview && (
        <ProjectOverviewDetails
          overview={overview}
          progressTone={isComplete ? 'complete' : 'active'}
        />
      )}
    </Pressable>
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
