import { api } from '@/lib/api/client';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { parseResponse } from '@/lib/api/parse-response';

export async function reviewProgressAction(
  projectId: string,
  progressId: string,
  decision: 'approved' | 'returned',
  observation?: string,
): Promise<MessageResponse> {
  const response = await api.post<unknown>(
    `/projects/${projectId}/progress/${progressId}/review`,
    { decision, observation },
  );
  return parseResponse(
    messageResponseSchema,
    response.data,
    'El servidor devolvió una respuesta inválida al revisar la planilla.',
  );
}
