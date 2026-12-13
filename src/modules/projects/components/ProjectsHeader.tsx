import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, hitSlop, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface ProjectsHeaderProps {
  userName: string;
  inProgressCount: number;
  completedCount: number;
  onNewProject: () => void;
}

export function ProjectsHeader({ userName, inProgressCount, completedCount, onNewProject }: ProjectsHeaderProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hola, {userName.split(' ')[0]}</Text>
      <Text style={styles.title}>Panel general</Text>
      <View style={styles.metrics}>
        <MetricCard count={inProgressCount} label="En progreso" tone="active" />
        <MetricCard count={completedCount} label="Finalizadas" tone="complete" />
      </View>
      <View style={styles.projectHeading}>
        <Text style={styles.sectionTitle}>Mis proyectos</Text>
        <Pressable
          onPress={onNewProject}
          accessibilityRole="button"
          accessibilityLabel="Nueva obra"
          hitSlop={hitSlop}
          style={({ pressed }) => [styles.btnPrimary, pressed && styles.pressed]}
        >
          <Text style={styles.btnPrimaryLabel}>+ Nueva obra</Text>
        </Pressable>
      </View>
    </View>
  );
}

function MetricCard({ count, label, tone }: { count: number; label: string; tone: 'active' | 'complete' }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.metric, tone === 'active' ? styles.activeMetric : styles.completeMetric]}>
      <Text style={styles.metricCount}>{count}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.sm },
    greeting: { color: colors.muted, fontSize: fontSize.caption },
    title: {
      fontSize: fontSize.section,
      fontWeight: '700',
      flexShrink: 1,
      color: colors.text,
    },
    metrics: { flexDirection: 'row', gap: spacing.sm },
    metric: { flex: 1, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    activeMetric: { borderLeftWidth: 3, borderLeftColor: colors.progress },
    completeMetric: { borderLeftWidth: 3, borderLeftColor: colors.success },
    metricCount: { color: colors.text, fontSize: fontSize.bodyLg, fontWeight: '700' },
    metricLabel: { color: colors.muted, fontSize: fontSize.caption },
    projectHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingTop: spacing.xs },
    sectionTitle: { color: colors.text, fontSize: fontSize.body, fontWeight: '700' },
    btnPrimary: {
      minHeight: 48,
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      justifyContent: 'center',
      alignItems: 'center',
    },
    btnPrimaryLabel: {
      color: colors.onPrimary,
      fontSize: fontSize.label,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.6,
    },
  });
}
