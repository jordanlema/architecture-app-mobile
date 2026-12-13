import { api } from '@/lib/api/client';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { MULTIPART_HEADERS } from '@/lib/api/multipart';
import { parseResponse } from '@/lib/api/parse-response';
import { PROGRESS_REQUEST_TIMEOUT_MS } from '@/modules/progress/constants/progress.constants';
import type { UpdateProgressPayload } from '@/modules/progress/interfaces/progress-payload.interface';
import { toProgressFormData } from '@/modules/progress/utils/progress-form-data';

export async function createRectificationAction(
  projectId: string,
  progressId: string,
  payload: UpdateProgressPayload & { reason: string },
  photoUris: string[],
): Promise<MessageResponse> {
  const response = await api.post<unknown>(
    `/projects/${projectId}/progress/${progressId}/rectifications`,
    toProgressFormData({ ...payload }, photoUris),
    { headers: MULTIPART_HEADERS, timeout: PROGRESS_REQUEST_TIMEOUT_MS },
  );
  return parseResponse(
    messageResponseSchema,
    response.data,
    'El servidor devolvió una respuesta inválida al rectificar la planilla.',
  );
}
