import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { INCIDENT_STATUS_LABELS } from '@/modules/incidents/constants/incident.constants';
import type { Incident } from '@/modules/incidents/schemas/incident.schema';
import { IncidentReviewActions } from '@/modules/incidents/components/IncidentReviewActions';

interface IncidentCardProps {
  incident: Incident;
  canReview: boolean;
  isReviewing: boolean;
  onReview: (incidentId: string, input: { decision: 'approve'; unitPrice: number } | { decision: 'reject'; observation: string }) => void;
}

export function IncidentCard({ incident, canReview, isReviewing, onReview }: IncidentCardProps) {
  const styles = useThemedStyles(createStyles);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>{incident.title}</Text>
        <Text style={styles.status}>{INCIDENT_STATUS_LABELS[incident.status]}</Text>
      </View>
      <Text style={styles.detail}>{incident.proposedCategory} · {incident.proposedDescription}</Text>
      <Text style={styles.detail}>{incident.quantity} {incident.unit} · Detectado el {incident.discoveredAt}</Text>
      <Text style={styles.reason}>{incident.reason}</Text>
      <Text style={styles.caption}>Reportado por {incident.reportedBy?.fullName ?? 'Usuario'}</Text>
      {incident.reviewObservation && <Text style={styles.observation}>Observación: {incident.reviewObservation}</Text>}
      {canReview && incident.status === 'reported' && (
        <>
          <Pressable onPress={() => setIsReviewOpen((value) => !value)} accessibilityRole="button" style={styles.reviewToggle}>
            <Text style={styles.reviewToggleLabel}>{isReviewOpen ? 'Cerrar revisión' : 'Revisar imprevisto'}</Text>
          </Pressable>
          {isReviewOpen && <IncidentReviewActions incidentId={incident.id} isSubmitting={isReviewing} onReview={onReview} />}
        </>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { padding: spacing.md, gap: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    heading: { gap: spacing.xs },
    title: { fontSize: fontSize.bodyLg, fontWeight: '700', color: colors.text },
    status: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
    detail: { color: colors.text, fontSize: fontSize.label },
    reason: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
    observation: { color: colors.warningText, backgroundColor: colors.warningBackground, padding: spacing.sm, borderRadius: radius.sm },
    reviewToggle: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primarySurface },
    reviewToggleLabel: { color: colors.primary, fontWeight: '600' },
  });
}
