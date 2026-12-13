import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { progressKeys } from '@/lib/query/keys/progress.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { reviewProgressAction } from '@/modules/progress/actions/review-progress.action';

export function useReviewProgress(projectId: string, progressId: string) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: (input: { decision: 'approved' | 'returned'; observation?: string }) =>
      reviewProgressAction(projectId, progressId, input.decision, input.observation),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: progressKeys.project(userId, projectId) });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
