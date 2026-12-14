import { StyleSheet, Text, View } from 'react-native';

import { formatMoney } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { budgetDiffersFromContract } from '@/modules/projects/utils/budget-mismatch';
import type { ProjectDetail } from '@/modules/projects/interfaces/project-detail.interface';

interface ProjectContractDetailsProps {
  project: ProjectDetail;
}

export function ProjectContractDetails({ project }: ProjectContractDetailsProps) {
  const styles = useThemedStyles(createStyles);
  const { budget } = project;
  const originalBudget = budget.total - budget.approvedIncidentAdditions;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Contrato</Text>
      <Text style={styles.body}>Contratante: {project.client}</Text>
      <Text style={styles.body}>Inicio: {project.startDate}</Text>
      <View style={styles.metricRow}>
        <View style={styles.metric}><Text style={styles.metricLabel}>Plazo base</Text><Text style={styles.metricValue}>{project.durationDays} días</Text></View>
        <View style={styles.metric}><Text style={styles.metricLabel}>Fin base</Text><Text style={styles.metricValue}>{project.estimatedEndDate}</Text></View>
      </View>
      <Text style={styles.body}>Monto contractual base: {formatMoney(project.totalBudget)}</Text>
      {(project.approvedAdditionalDays > 0 || budget.approvedIncidentAdditions > 0) && <View style={styles.impactSummary}>
        <Text style={styles.impactTitle}>Cambios aprobados</Text>
        {budget.approvedIncidentAdditions > 0 && <Text style={styles.body}>Adicionales al presupuesto: {formatMoney(budget.approvedIncidentAdditions)}</Text>}
        {budget.approvedIncidentAdditions > 0 && <Text style={styles.body}>Monto actualizado: {formatMoney(project.revisedContractBudget ?? project.totalBudget + budget.approvedIncidentAdditions)}</Text>}
        {project.approvedAdditionalDays > 0 && <Text style={styles.body}>Plazo vigente: {project.revisedDurationDays ?? project.durationDays + project.approvedAdditionalDays} días · Fin proyectado: {project.revisedEstimatedEndDate ?? project.estimatedEndDate}</Text>}
      </View>}
      {budget.hasBudget && <Text style={styles.body}>Presupuesto vigente por rubros: {formatMoney(budget.total)}</Text>}
      {budgetDiffersFromContract(project) && (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            El presupuesto inicial ({formatMoney(originalBudget)}) no coincide con el monto
            contratado ({formatMoney(project.totalBudget)}).
          </Text>
        </View>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    title: { fontSize: fontSize.section, fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    metricRow: { flexDirection: 'row', gap: spacing.sm },
    metric: { flex: 1, gap: spacing.xs },
    metricLabel: { color: colors.muted, fontSize: fontSize.caption },
    metricValue: { color: colors.text, fontSize: fontSize.label, fontWeight: '600' },
    impactSummary: { gap: spacing.xs, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    impactTitle: { color: colors.primary, fontSize: fontSize.label, fontWeight: '700' },
    warning: { backgroundColor: colors.warningBackground, padding: spacing.md, borderRadius: radius.md },
    warningText: { color: colors.warningText },
  });
}
