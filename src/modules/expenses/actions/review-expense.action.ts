import { api } from '@/lib/api/client';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { parseResponse } from '@/lib/api/parse-response';
import type { ReviewExpenseInput } from '@/modules/expenses/schemas/expense.schema';

export async function reviewExpenseAction(
  projectId: string,
  expenseId: string,
  input: ReviewExpenseInput,
): Promise<MessageResponse> {
  const response = await api.post<unknown>(`/projects/${projectId}/expenses/${expenseId}/review`, input);
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al revisar el gasto.');
}
