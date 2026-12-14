import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useApiImageSource } from '@/lib/api/useApiImageSource';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { INCIDENT_SEVERITY_LABELS, INCIDENT_STATUS_LABELS } from '@/modules/incidents/constants/incident.constants';
import type { Incident } from '@/modules/incidents/schemas/incident.schema';
import type { ReviewIncidentPayload } from '@/modules/incidents/schemas/incident.schema';
import { IncidentReviewActions } from '@/modules/incidents/components/IncidentReviewActions';
import { PhotoThumbnails } from '@/shared/components/PhotoThumbnails';

interface IncidentCardProps {
  incident: Incident;
  canReview: boolean;
  isReviewing: boolean;
  onReview: (incidentId: string, input: ReviewIncidentPayload) => void;
}

export function IncidentCard({ incident, canReview, isReviewing, onReview }: IncidentCardProps) {
  const styles = useThemedStyles(createStyles);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const toSource = useApiImageSource();
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>{incident.title}</Text>
        <View style={[styles.statusBadge, incident.status === 'budgeted' ? styles.approvedBadge : undefined, incident.status === 'rejected' ? styles.rejectedBadge : undefined]}>
          <Text style={[styles.status, incident.status === 'budgeted' ? styles.approvedText : undefined, incident.status === 'rejected' ? styles.rejectedText : undefined]}>{INCIDENT_STATUS_LABELS[incident.status]}</Text>
        </View>
      </View>
      <Text style={styles.rubro}>{incident.proposedCategory} · {incident.proposedDescription}</Text>
      <Text style={styles.detail}>{incident.quantity} {incident.unit} · Detectado el {incident.discoveredAt}</Text>
      <Text style={[styles.severity, styles[SEVERITY_STYLES[incident.severity]]]}>
        Gravedad: {INCIDENT_SEVERITY_LABELS[incident.severity]}
      </Text>
      {incident.photos.length > 0 && (
        <PhotoThumbnails size={56} photos={incident.photos.map((photo) => ({ key: photo.id, source: toSource(photo.url) }))} />
      )}
      {incident.status === 'budgeted' && incident.approvedAdditionalDays > 0 && (
        <Text style={styles.impact}>{incident.approvedAdditionalDays} días añadidos al plazo proyectado</Text>
      )}
      <Text style={styles.reason}>{incident.reason}</Text>
      <Text style={styles.caption}>Reportado por {incident.reportedBy?.fullName ?? 'Usuario'}</Text>
      {incident.reviewObservation && <Text style={styles.observation}>Observación: {incident.reviewObservation}</Text>}
      {canReview && incident.status === 'reported' && (
        <>
          <Pressable onPress={() => setIsReviewOpen((value) => !value)} accessibilityRole="button" style={styles.reviewToggle}>
            <Text style={styles.reviewToggleLabel}>{isReviewOpen ? 'Cerrar revisión' : 'Revisar imprevisto'}</Text>
          </Pressable>
          {isReviewOpen && <IncidentReviewActions incidentId={incident.id} quantity={incident.quantity} unit={incident.unit} isSubmitting={isReviewing} onReview={onReview} />}
        </>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { padding: spacing.md, gap: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    heading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
    title: { flex: 1, fontSize: fontSize.bodyLg, fontWeight: '700', color: colors.text },
    statusBadge: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, backgroundColor: colors.primarySurface },
    approvedBadge: { backgroundColor: colors.successSurface },
    rejectedBadge: { backgroundColor: colors.errorBackground },
    status: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
    approvedText: { color: colors.success },
    rejectedText: { color: colors.errorText },
    rubro: { color: colors.text, fontSize: fontSize.label, fontWeight: '600' },
    impact: { color: colors.success, fontSize: fontSize.caption, fontWeight: '600' },
    detail: { color: colors.text, fontSize: fontSize.label },
    severity: { alignSelf: 'flex-start', borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, fontSize: fontSize.caption, fontWeight: '600' },
    lowSeverity: { color: colors.success, backgroundColor: colors.successSurface },
    mediumSeverity: { color: colors.warningText, backgroundColor: colors.warningBackground },
    highSeverity: { color: colors.errorText, backgroundColor: colors.errorBackground },
    criticalSeverity: { color: colors.onPrimary, backgroundColor: colors.danger },
    reason: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    observation: { color: colors.warningText, backgroundColor: colors.warningBackground, padding: spacing.sm, borderRadius: radius.sm },
    reviewToggle: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primarySurface },
    reviewToggleLabel: { color: colors.primary, fontWeight: '600' },
  });
}

const SEVERITY_STYLES = {
  low: 'lowSeverity',
  medium: 'mediumSeverity',
  high: 'highSeverity',
  critical: 'criticalSeverity',
} as const;
