import { toUserRoles } from '@/lib/session';
import type { SessionState } from '@/lib/session/session.store';
import type { AuthSessionResponse } from '@/modules/auth/schemas/login.schema';

const NO_ROLE_MESSAGE = 'Tu cuenta no tiene un rol habilitado para usar la app.';

export async function saveAuthSession(
  signIn: SessionState['signIn'],
  { token, user }: AuthSessionResponse,
): Promise<void> {
  const roles = toUserRoles(user.roles);
  if (!roles) throw new Error(NO_ROLE_MESSAGE);
  await signIn({
    token,
    userId: user.id,
    roles,
    fullName: user.fullName,
    email: user.email,
  });
}
