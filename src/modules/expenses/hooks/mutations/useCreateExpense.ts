import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { expenseKeys } from '@/lib/query/keys/expenses.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { createExpenseAction } from '@/modules/expenses/actions/create-expense.action';
import type { CreateExpensePayload } from '@/modules/expenses/schemas/expense.schema';

export function useCreateExpense(projectId: string) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: (input: CreateExpensePayload) => createExpenseAction(projectId, input),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: expenseKeys.project(userId, projectId) });
      void queryClient.invalidateQueries({ queryKey: expenseKeys.summary(userId, projectId) });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
