import { api } from '@/lib/api/client';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { parseResponse } from '@/lib/api/parse-response';
import type { CreateExpensePayload } from '@/modules/expenses/schemas/expense.schema';

export async function createExpenseAction(projectId: string, input: CreateExpensePayload): Promise<MessageResponse> {
  const response = await api.post<unknown>(`/projects/${projectId}/expenses`, input);
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al registrar el gasto.');
}
