import type { MessageResponse } from '@/lib/api/message-response.schema';
import { createBudgetAction } from '@/modules/budget/actions/create-budget.action';
import { deleteBudgetAction } from '@/modules/budget/actions/delete-budget.action';
import type { BudgetPreview } from '@/modules/budget/interfaces/budget-preview.interface';
import { toCreateBudgetPayload } from '@/modules/budget/utils/budget.mapper';

export function createProjectBudget(projectId: string, preview: BudgetPreview): Promise<MessageResponse> {
  return createBudgetAction(projectId, toCreateBudgetPayload(preview));
}

export function deleteProjectBudget(projectId: string): Promise<MessageResponse> {
  return deleteBudgetAction(projectId);
}
