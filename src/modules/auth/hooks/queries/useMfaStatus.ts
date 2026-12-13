import { useQuery } from '@tanstack/react-query';

import { mfaKeys } from '@/lib/query/keys/mfa.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { getMfaStatusAction } from '@/modules/auth/actions/get-mfa-status.action';

export function useMfaStatus() {
  const userId = useSessionStore(selectUserId);
  return useQuery({
    queryKey: mfaKeys.status(userId),
    queryFn: ({ signal }) => getMfaStatusAction(signal),
    enabled: userId !== null,
  });
}
