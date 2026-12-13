import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/lib/session';
import { loginAction } from '@/modules/auth/actions/login.action';
import { saveAuthSession } from '@/modules/auth/services/save-auth-session.service';
import type { LoginPayload } from '@/modules/auth/schemas/login.schema';

export function useLogin() {
  const signIn = useSessionStore((state) => state.signIn);

  return useMutation({
    // Sin un rol conocido no se guarda la sesión: el usuario no tendría ninguna pantalla disponible.
    mutationFn: async (payload: LoginPayload) => {
      const response = await loginAction(payload);
      if ('mfaRequired' in response) {
        return { kind: 'mfa' as const, challengeToken: response.challengeToken };
      }
      await saveAuthSession(signIn, response);
      return { kind: 'authenticated' as const };
    },
    meta: { showsErrorInline: true },
  });
}
