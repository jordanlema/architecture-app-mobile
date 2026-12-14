import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { reviewIncidentSchema } from '@/modules/incidents/schemas/incident.schema';
import type { ReviewIncidentPayload } from '@/modules/incidents/schemas/incident.schema';
import { TextField } from '@/shared/components/TextField';

interface IncidentReviewActionsProps {
  incidentId: string;
  quantity: number;
  unit: string;
  isSubmitting: boolean;
  onReview: (incidentId: string, input: ReviewIncidentPayload) => void;
}

export function IncidentReviewActions({ incidentId, quantity, unit, isSubmitting, onReview }: IncidentReviewActionsProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const [unitPrice, setUnitPrice] = useState('');
  const [additionalDays, setAdditionalDays] = useState('0');
  const [observation, setObservation] = useState('');
  const [error, setError] = useState<string>();
  const unitPriceValue = Number(unitPrice);
  const hasEstimatedAddition = unitPrice.trim() !== '' && Number.isFinite(unitPriceValue);
  const estimatedAddition = quantity * unitPriceValue;
  const approve = () => submit({ decision: 'approve', unitPrice, additionalDays }, setError, (input) => onReview(incidentId, input));
  const reject = () => submit({ decision: 'reject', observation }, setError, (input) => onReview(incidentId, input));

  return (
    <View style={styles.form}>
      <Text style={styles.sectionTitle}>Impacto que se aprobará</Text>
      <Text style={styles.hint}>Al aprobar, el rubro se agrega al presupuesto vigente y los días se suman al plazo proyectado.</Text>
      <View style={styles.approvalFields}>
        <TextField label={`Precio unitario (USD/${unit})`} value={unitPrice} onChangeText={setUnitPrice} keyboardType="decimal-pad" />
        <Text style={styles.estimate}>{hasEstimatedAddition ? `Incremento estimado: ${formatMoney(estimatedAddition)}` : 'Ingresa un precio para ver el incremento estimado.'}</Text>
        <TextField label="Días adicionales" value={additionalDays} onChangeText={setAdditionalDays} keyboardType="number-pad" />
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      {isSubmitting ? <ActivityIndicator color={colors.primary} /> : (
        <>
          <Pressable onPress={approve} accessibilityRole="button" accessibilityLabel="Aprobar rubro y plazo" style={styles.approve}><Text style={styles.approveText}>Aprobar impacto</Text></Pressable>
          <View style={styles.rejectSection}>
            <Text style={styles.sectionTitle}>Si la propuesta no procede</Text>
            <TextField label="Motivo del rechazo" value={observation} onChangeText={setObservation} multiline />
            <Pressable onPress={reject} accessibilityRole="button" style={styles.reject}><Text style={styles.rejectText}>Rechazar propuesta</Text></Pressable>
          </View>
        </>
      )}
    </View>
  );
}

function submit(
  input: unknown,
  setError: (message?: string) => void,
  onValid: (value: ReviewIncidentPayload) => void,
) {
  const parsed = reviewIncidentSchema.safeParse(input);
  if (!parsed.success) {
    setError(parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.');
    return;
  }
  setError(undefined);
  onValid(parsed.data);
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    form: { gap: spacing.sm, paddingTop: spacing.sm },
    sectionTitle: { color: colors.text, fontSize: fontSize.label, fontWeight: '700' },
    hint: { color: colors.muted, fontSize: fontSize.caption, lineHeight: 19 },
    approvalFields: { gap: spacing.xs },
    estimate: { color: colors.text, fontSize: fontSize.label, fontWeight: '600' },
    rejectSection: { gap: spacing.sm, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    approve: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    approveText: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    reject: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.danger },
    rejectText: { color: colors.danger, fontWeight: '600' },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
