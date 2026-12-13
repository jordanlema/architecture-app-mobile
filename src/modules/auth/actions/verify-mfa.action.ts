import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { sessionResponseSchema } from '@/modules/auth/schemas/login.schema';
import type { AuthSessionResponse } from '@/modules/auth/schemas/login.schema';

export async function verifyMfaAction(
  challengeToken: string,
  code: string,
): Promise<AuthSessionResponse> {
  const response = await api.post<unknown>('/auth/mfa/verify', {
    challengeToken,
    code,
  });
  return parseResponse(
    sessionResponseSchema,
    response.data,
    'El servidor devolvió una respuesta inválida al verificar el código.',
  ).data;
}
