import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/lib/session';
import { saveAuthSession } from '@/modules/auth/services/save-auth-session.service';
import { verifyMfaAction } from '@/modules/auth/actions/verify-mfa.action';

interface VerifyMfaInput {
  challengeToken: string;
  code: string;
}

export function useVerifyMfa() {
  const signIn = useSessionStore((state) => state.signIn);
  return useMutation({
    mutationFn: async ({ challengeToken, code }: VerifyMfaInput) => {
      const session = await verifyMfaAction(challengeToken, code);
      await saveAuthSession(signIn, session);
    },
    meta: { showsErrorInline: true },
  });
}
