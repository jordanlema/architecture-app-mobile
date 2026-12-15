import { archiveProjectAction } from '@/modules/projects/actions/archive-project.action';

export function archiveProject(projectId: string) {
  return archiveProjectAction(projectId);
}
