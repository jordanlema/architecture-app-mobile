import { api } from '@/lib/api/client';
import { MULTIPART_HEADERS, toMultipartFormData } from '@/lib/api/multipart';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { parseResponse } from '@/lib/api/parse-response';
import type { CreateIncidentPayload } from '@/modules/incidents/schemas/incident.schema';

export async function createIncidentAction(projectId: string, input: CreateIncidentPayload, photoUris: string[]): Promise<MessageResponse> {
  const response = await api.post<unknown>(
    `/projects/${projectId}/incidents`,
    toMultipartFormData({ ...input }, photoUris),
    { headers: MULTIPART_HEADERS },
  );
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al registrar el imprevisto.');
}
