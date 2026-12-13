import { useQuery } from '@tanstack/react-query';

import { expenseKeys } from '@/lib/query/keys/expenses.keys';
import { selectIsArchitect, selectUserId, useSessionStore } from '@/lib/session';
import { getExpenseSummaryAction } from '@/modules/expenses/actions/get-expense-summary.action';

export function useExpenseSummary(projectId: string) {
  const userId = useSessionStore(selectUserId);
  const isArchitect = useSessionStore(selectIsArchitect);
  return useQuery({
    queryKey: expenseKeys.summary(userId, projectId),
    queryFn: ({ signal }) => getExpenseSummaryAction(projectId, signal),
    enabled: isArchitect && userId !== null && Boolean(projectId),
  });
}
