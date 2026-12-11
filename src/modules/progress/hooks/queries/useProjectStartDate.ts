import { useProgressSummary } from '@/modules/progress/hooks/queries/useProgressSummary';
import type { ProgressSummary } from '@/modules/progress/interfaces/progress-summary.interface';

const selectStartDate = (summary: ProgressSummary) => summary.project.startDate;

// Sale del resumen de la obra, que se guarda para usarse sin conexión.
export function useProjectStartDate(projectId: string): string | undefined {
  return useProgressSummary(projectId, selectStartDate).data;
}
