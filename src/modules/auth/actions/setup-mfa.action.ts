import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { mfaSetupResponseSchema } from '@/modules/auth/schemas/mfa-settings.schema';
import type { MfaSetup } from '@/modules/auth/schemas/mfa-settings.schema';

export async function setupMfaAction(): Promise<MfaSetup> {
  const response = await api.post<unknown>('/auth/mfa/setup');
  return parseResponse(mfaSetupResponseSchema, response.data, 'No se pudo iniciar la configuración de MFA.').data;
}
