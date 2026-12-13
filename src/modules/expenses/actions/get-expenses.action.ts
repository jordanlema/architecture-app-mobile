import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { expensesResponseSchema } from '@/modules/expenses/schemas/expense.schema';
import type { Expense } from '@/modules/expenses/schemas/expense.schema';

export async function getExpensesAction(projectId: string, signal?: AbortSignal): Promise<Expense[]> {
  const response = await api.get<unknown>(`/projects/${projectId}/expenses`, { signal });
  return parseResponse(expensesResponseSchema, response.data, 'El servidor devolvió gastos inválidos.').data;
}
