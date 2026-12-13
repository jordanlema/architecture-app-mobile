import { useQuery } from '@tanstack/react-query';

import { progressKeys } from '@/lib/query/keys/progress.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { getProgressHistoryAction } from '@/modules/progress/actions/get-progress-history.action';

export function useProgressHistory(projectId: string, progressId: string) {
  const userId = useSessionStore(selectUserId);

  return useQuery({
    queryKey: progressKeys.history(userId, projectId, progressId),
    queryFn: ({ signal }) => getProgressHistoryAction(projectId, progressId, signal),
    enabled: userId !== null && Boolean(projectId) && Boolean(progressId),
  });
}
