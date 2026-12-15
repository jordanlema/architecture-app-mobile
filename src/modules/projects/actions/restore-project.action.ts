import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { messageResponseSchema } from '@/lib/api/message-response.schema';

export async function restoreProjectAction(projectId: string) {
  const response = await api.patch<unknown>(`/projects/${projectId}/restore`);
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al restaurar la obra.');
}
