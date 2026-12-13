const all = ['expenses'] as const;

export const expenseKeys = {
  all,
  project: (userId: string | null, projectId: string) => [...all, userId, projectId] as const,
  summary: (userId: string | null, projectId: string) => [...expenseKeys.project(userId, projectId), 'summary'] as const,
};
