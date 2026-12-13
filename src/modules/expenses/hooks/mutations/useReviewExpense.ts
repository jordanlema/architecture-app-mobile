import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { expenseKeys } from '@/lib/query/keys/expenses.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { reviewExpenseAction } from '@/modules/expenses/actions/review-expense.action';
import type { ReviewExpenseInput } from '@/modules/expenses/schemas/expense.schema';

interface ReviewExpenseVariables {
  expenseId: string;
  input: ReviewExpenseInput;
}

export function useReviewExpense(projectId: string) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: ({ expenseId, input }: ReviewExpenseVariables) => reviewExpenseAction(projectId, expenseId, input),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: expenseKeys.project(userId, projectId) });
      void queryClient.invalidateQueries({ queryKey: expenseKeys.summary(userId, projectId) });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
