import { updateProjectAction } from '@/modules/projects/actions/update-project.action';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';

export function updateProject(projectId: string, payload: CreateProjectPayload) {
  return updateProjectAction(projectId, payload);
}
