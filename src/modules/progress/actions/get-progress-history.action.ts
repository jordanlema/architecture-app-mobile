import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { progressHistoryResponseSchema } from '@/modules/progress/schemas/progress-history.schema';

export async function getProgressHistoryAction(projectId: string, progressId: string, signal?: AbortSignal) {
  const response = await api.get<unknown>(`/projects/${projectId}/progress/${progressId}/history`, { signal });
  return parseResponse(
    progressHistoryResponseSchema,
    response.data,
    'El servidor devolvió un historial de planilla inválido.',
  ).data;
}
