import type { ProjectDetail } from '@/modules/projects/interfaces/project-detail.interface';

// Tolerancia de un centavo para diferencias de redondeo.
const MONEY_TOLERANCE = 0.01;

export function budgetDiffersFromContract({ budget, totalBudget }: ProjectDetail): boolean {
  const originalBudget = budget.total - budget.approvedIncidentAdditions;
  return budget.hasBudget && Math.abs(originalBudget - totalBudget) > MONEY_TOLERANCE;
}
