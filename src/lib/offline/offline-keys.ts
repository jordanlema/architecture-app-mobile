// Una clave por consulta guardada; cada usuario tiene sus propias copias (owner_id).
export const offlineKeys = {
  projects: () => 'projects',
  projectDetail: (projectId: string) => `project-detail:${projectId}`,
  assignedProjects: () => 'assigned-projects',
  progressSummary: (projectId: string) => `progress-summary:${projectId}`,
  recordableItems: (projectId: string) => `recordable-items:${projectId}`,
};
