import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';

export async function updateProjectAction(projectId: string, payload: CreateProjectPayload) {
  const response = await api.put<unknown>(`/projects/${projectId}`, payload);
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al actualizar la obra.');
}
