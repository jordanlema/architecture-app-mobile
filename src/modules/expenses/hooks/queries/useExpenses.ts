import { useQuery } from '@tanstack/react-query';

import { expenseKeys } from '@/lib/query/keys/expenses.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { getExpensesAction } from '@/modules/expenses/actions/get-expenses.action';

export function useExpenses(projectId: string) {
  const userId = useSessionStore(selectUserId);
  return useQuery({
    queryKey: expenseKeys.project(userId, projectId),
    queryFn: ({ signal }) => getExpensesAction(projectId, signal),
    enabled: userId !== null && Boolean(projectId),
  });
}
