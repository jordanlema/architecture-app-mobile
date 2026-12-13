import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { reviewIncidentSchema } from '@/modules/incidents/schemas/incident.schema';
import { TextField } from '@/shared/components/TextField';

interface IncidentReviewActionsProps {
  incidentId: string;
  isSubmitting: boolean;
  onReview: (incidentId: string, input: { decision: 'approve'; unitPrice: number } | { decision: 'reject'; observation: string }) => void;
}

export function IncidentReviewActions({ incidentId, isSubmitting, onReview }: IncidentReviewActionsProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const [unitPrice, setUnitPrice] = useState('');
  const [observation, setObservation] = useState('');
  const [error, setError] = useState<string>();
  const approve = () => submit({ decision: 'approve', unitPrice }, setError, (input) => onReview(incidentId, input));
  const reject = () => submit({ decision: 'reject', observation }, setError, (input) => onReview(incidentId, input));

  return (
    <View style={styles.form}>
      <TextField label="Precio unitario para el presupuesto" value={unitPrice} onChangeText={setUnitPrice} keyboardType="decimal-pad" />
      <TextField label="Observación para rechazar" value={observation} onChangeText={setObservation} multiline />
      {error && <Text style={styles.error}>{error}</Text>}
      {isSubmitting ? <ActivityIndicator color={colors.primary} /> : (
        <View style={styles.buttons}>
          <Pressable onPress={approve} accessibilityRole="button" style={styles.approve}><Text style={styles.approveText}>Aprobar e incorporar</Text></Pressable>
          <Pressable onPress={reject} accessibilityRole="button" style={styles.reject}><Text style={styles.rejectText}>Rechazar</Text></Pressable>
        </View>
      )}
    </View>
  );
}

function submit(
  input: unknown,
  setError: (message?: string) => void,
  onValid: (value: { decision: 'approve'; unitPrice: number } | { decision: 'reject'; observation: string }) => void,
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
    buttons: { gap: spacing.sm },
    approve: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    approveText: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    reject: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.danger },
    rejectText: { color: colors.danger, fontWeight: '600' },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
