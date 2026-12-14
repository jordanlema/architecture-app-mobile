import { StyleSheet, Text, View } from 'react-native';

import { formatDateTime, formatPercent } from '@/lib/format';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { ProgressBar } from '@/shared/components/ProgressBar';
import type { ProjectOverview } from '@/modules/projects/interfaces/project-overview.interface';

interface ProjectOverviewDetailsProps {
  overview: ProjectOverview;
  progressTone: 'active' | 'complete';
}

export function ProjectOverviewDetails({ overview, progressTone }: ProjectOverviewDetailsProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.bar}>
          <ProgressBar percent={overview.progressPercent} tone={progressTone} />
        </View>
        <Text style={styles.percent}>{formatPercent(overview.progressPercent)}</Text>
      </View>
      <Text style={styles.caption}>
        {overview.resident ? `Residente: ${overview.resident.fullName}` : 'Sin residente asignado'}
      </Text>
      <Text style={styles.caption}>
        {overview.lastProgressAt ? `Último avance: ${formatDateTime(overview.lastProgressAt)}` : 'Sin avances registrados'}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.xs, marginTop: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    bar: { flex: 1 },
    percent: { color: colors.text, fontWeight: '600', fontSize: fontSize.label, fontVariant: ['tabular-nums'] },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}
