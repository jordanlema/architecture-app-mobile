import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { useProgressHistory } from '@/modules/progress/hooks/queries/useProgressHistory';
import type { ProgressHistoryVersion } from '@/modules/progress/schemas/progress-history.schema';

interface ProgressHistorySectionProps {
  projectId: string;
  progressId: string;
}

export function ProgressHistorySection({ projectId, progressId }: ProgressHistorySectionProps) {
  const styles = useThemedStyles(createStyles);
  const { data, isLoading, isError } = useProgressHistory(projectId, progressId);

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Historial de versiones</Text>
      {isLoading && <ActivityIndicator />}
      {isError && <Text style={styles.muted}>No se pudo cargar el historial.</Text>}
      {data?.versions.map((version) => <HistoryVersion key={version.version} version={version} />)}
    </View>
  );
}

function HistoryVersion({ version }: { version: ProgressHistoryVersion }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Versión {version.version} · {STATUS_LABELS[version.status]}</Text>
      <Text style={styles.value}>{version.quantity}</Text>
      <Text style={styles.muted}>Registrada por {version.createdBy.fullName} · {new Date(version.createdAt).toLocaleDateString()}</Text>
      {version.changeReason && <Text style={styles.body}>Motivo: {version.changeReason}</Text>}
      {version.observation && <Text style={styles.body}>Observación: {version.observation}</Text>}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm },
    heading: { color: colors.text, fontSize: fontSize.label, fontWeight: '700' },
    card: { gap: spacing.xs, borderRadius: radius.md, padding: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    title: { color: colors.text, fontSize: fontSize.body, fontWeight: '600' },
    value: { color: colors.primary, fontSize: fontSize.bodyLg, fontWeight: '700' },
    muted: { color: colors.muted, fontSize: fontSize.caption },
    body: { color: colors.text, fontSize: fontSize.body },
  });
}

const STATUS_LABELS = {
  pending: 'Pendiente',
  returned: 'Devuelta',
  approved: 'Aprobada',
  voided: 'Anulada',
} as const;
