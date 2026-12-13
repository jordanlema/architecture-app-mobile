// Filtros y consultas forman parte de la clave tal como llegan: cada combinación se guarda por separado.
const all = ['progress'] as const;
const project = (userId: string | null, projectId: string) => [...all, userId, projectId] as const;
const entryLists = (userId: string | null, projectId: string) => [...project(userId, projectId), 'entries'] as const;

export const progressKeys = {
  all,
  project,
  summary: (userId: string | null, projectId: string) => [...project(userId, projectId), 'summary'] as const,
  financial: (userId: string | null, projectId: string) => [...project(userId, projectId), 'financial'] as const,
  filterOptions: (userId: string | null, projectId: string) =>
    [...project(userId, projectId), 'filter-options'] as const,
  recordableItems: (userId: string | null, projectId: string, query: object) =>
    [...project(userId, projectId), 'recordable-items', query] as const,
  entry: (userId: string | null, projectId: string, progressId: string) =>
    [...project(userId, projectId), 'entry', progressId] as const,
  history: (userId: string | null, projectId: string, progressId: string) =>
    [...project(userId, projectId), 'history', progressId] as const,
  pending: (userId: string | null) => [...all, userId, 'pending'] as const,
  entries: (userId: string | null, projectId: string, filters: object) =>
    [...entryLists(userId, projectId), filters] as const,
};
