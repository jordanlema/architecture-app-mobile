import { restoreProjectAction } from '@/modules/projects/actions/restore-project.action';

export function restoreProject(projectId: string) {
  return restoreProjectAction(projectId);
}
