import { api } from '@/lib/api/client';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { parseResponse } from '@/lib/api/parse-response';
import type { ReviewIncidentPayload } from '@/modules/incidents/schemas/incident.schema';

export async function reviewIncidentAction(
  projectId: string,
  incidentId: string,
  input: ReviewIncidentPayload,
): Promise<MessageResponse> {
  const response = await api.post<unknown>(`/projects/${projectId}/incidents/${incidentId}/review`, input);
  return parseResponse(messageResponseSchema, response.data, 'El servidor devolvió una respuesta inválida al revisar el imprevisto.');
}
