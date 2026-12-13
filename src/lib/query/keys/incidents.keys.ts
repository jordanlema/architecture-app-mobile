const all = ['incidents'] as const;

export const incidentKeys = {
  all,
  project: (userId: string | null, projectId: string) => [...all, userId, projectId] as const,
};
