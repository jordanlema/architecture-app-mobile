import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { expenseSummaryResponseSchema } from '@/modules/expenses/schemas/expense.schema';
import type { ExpenseSummary } from '@/modules/expenses/schemas/expense.schema';

export async function getExpenseSummaryAction(projectId: string, signal?: AbortSignal): Promise<ExpenseSummary> {
  const response = await api.get<unknown>(`/projects/${projectId}/expenses/summary`, { signal });
  return parseResponse(expenseSummaryResponseSchema, response.data, 'El servidor devolvió un resumen de gastos inválido.').data;
}
