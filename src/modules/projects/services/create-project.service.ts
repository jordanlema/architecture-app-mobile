import { createProjectAction } from '@/modules/projects/actions/create-project.action';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import type { CreateProjectResponse } from '@/modules/projects/schemas/create-project.schema';

export function createProject(payload: CreateProjectPayload): Promise<CreateProjectResponse> {
  return createProjectAction(payload);
}
