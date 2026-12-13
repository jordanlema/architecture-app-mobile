import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { mfaStatusResponseSchema } from '@/modules/auth/schemas/mfa-settings.schema';

export async function getMfaStatusAction(signal?: AbortSignal): Promise<boolean> {
  const response = await api.get<unknown>('/auth/mfa/status', { signal });
  return parseResponse(mfaStatusResponseSchema, response.data, 'El servidor devolvió un estado MFA inválido.').data.enabled;
}
