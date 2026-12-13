import { api } from '@/lib/api/client';
import { MULTIPART_HEADERS } from '@/lib/api/multipart';
import { parseResponse } from '@/lib/api/parse-response';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { PROGRESS_REQUEST_TIMEOUT_MS } from '@/modules/progress/constants/progress.constants';
import { toProgressFormData } from '@/modules/progress/utils/progress-form-data';
import type { CreateProgressPayload } from '@/modules/progress/interfaces/progress-payload.interface';

// El avance y sus fotos viajan en una sola petición: el servidor guarda todo o nada.
export async function createProgressAction(
  projectId: string,
  payload: CreateProgressPayload,
  photoUris: string[],
): Promise<MessageResponse> {
  const formData = toProgressFormData({ ...payload }, photoUris);
  const response = await api.post<unknown>(`/projects/${projectId}/progress`, formData, {
    headers: { ...MULTIPART_HEADERS, 'Idempotency-Key': payload.id },
    timeout: PROGRESS_REQUEST_TIMEOUT_MS,
  });
  return parseResponse(
    messageResponseSchema,
    response.data,
    'El servidor devolvió una respuesta inválida al registrar el avance.',
  );
}
