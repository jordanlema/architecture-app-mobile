import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { mfaKeys } from '@/lib/query/keys/mfa.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { disableMfaAction } from '@/modules/auth/actions/disable-mfa.action';
import { enableMfaAction } from '@/modules/auth/actions/enable-mfa.action';
import { setupMfaAction } from '@/modules/auth/actions/setup-mfa.action';
import type { DisableMfaInput, EnableMfaInput } from '@/modules/auth/schemas/mfa-settings.schema';

export function useMfaSettingsMutations() {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  const invalidateStatus = () => void queryClient.invalidateQueries({ queryKey: mfaKeys.status(userId) });
  const setup = useMutation({ mutationFn: setupMfaAction });
  const enable = useMutation({
    mutationFn: ({ code }: EnableMfaInput) => enableMfaAction(code),
    onSuccess: ({ message }) => {
      invalidateStatus();
      Toast.show({ type: 'success', text1: message });
    },
  });
  const disable = useMutation({
    mutationFn: ({ password, code }: DisableMfaInput) => disableMfaAction(password, code),
    onSuccess: ({ message }) => {
      invalidateStatus();
      Toast.show({ type: 'success', text1: message });
    },
  });
  return { setup, enable, disable };
}
