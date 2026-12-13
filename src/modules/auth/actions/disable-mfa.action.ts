import { api } from '@/lib/api/client';
import { messageResponseSchema } from '@/lib/api/message-response.schema';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { parseResponse } from '@/lib/api/parse-response';

export async function disableMfaAction(password: string, code: string): Promise<MessageResponse> {
  const response = await api.post<unknown>('/auth/mfa/disable', { password, code });
  return parseResponse(messageResponseSchema, response.data, 'No se pudo desactivar la autenticación multifactor.');
}
