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

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Contrato</Text>
      <Text style={styles.body}>Contratante: {project.client}</Text>
      <Text style={styles.body}>Inicio: {project.startDate} · Plazo: {project.durationDays} días</Text>
      <Text style={styles.body}>Fin estimado: {project.estimatedEndDate}</Text>
      <Text style={styles.body}>Monto contratado: {formatMoney(project.totalBudget)}</Text>
      {budget.hasBudget && <Text style={styles.body}>Presupuesto cargado: {formatMoney(budget.total)}</Text>}
      {budgetDiffersFromContract(project) && (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            El total del presupuesto ({formatMoney(budget.total)}) no coincide con el monto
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
    warning: { backgroundColor: colors.warningBackground, padding: spacing.md, borderRadius: radius.md },
    warningText: { color: colors.warningText },
  });
}
