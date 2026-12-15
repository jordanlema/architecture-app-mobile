import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { messageResponseSchema } from '@/lib/api/message-response.schema';

export async function archiveProjectAction(projectId: string) {
  const response = await api.delete<unknown>(`/projects/${projectId}`);
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al archivar la obra.');
}
