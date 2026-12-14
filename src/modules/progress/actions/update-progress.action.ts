import { api } from '@/lib/api/client';
import { MULTIPART_HEADERS, toMultipartFormData } from '@/lib/api/multipart';
import { parseResponse } from '@/lib/api/parse-response';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { PROGRESS_REQUEST_TIMEOUT_MS } from '@/modules/progress/constants/progress.constants';
import type { UpdateProgressPayload } from '@/modules/progress/interfaces/progress-payload.interface';

// Campos, fotos quitadas y fotos nuevas se guardan juntos en una sola petición.
export async function updateProgressAction(
  projectId: string,
  progressId: string,
  payload: UpdateProgressPayload,
  photoUris: string[],
): Promise<MessageResponse> {
  const response = await api.patch<unknown>(
    `/projects/${projectId}/progress/${progressId}`,
    toMultipartFormData({ ...payload }, photoUris),
    { headers: MULTIPART_HEADERS, timeout: PROGRESS_REQUEST_TIMEOUT_MS },
  );
  return parseResponse(
    messageResponseSchema,
    response.data,
    'El servidor devolvió una respuesta inválida al editar el avance.',
  );
}
