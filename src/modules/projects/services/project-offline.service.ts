import { ApiError } from '@/lib/api/error';
import { loadWithOfflineCopy } from '@/lib/offline/offline-copy.service';
import { offlineKeys } from '@/lib/offline/offline-keys';
import { isSameSession, useSessionStore } from '@/lib/session';
import { getAssignedProjectsAction } from '@/modules/projects/actions/get-assigned-projects.action';
import { getProjectAction } from '@/modules/projects/actions/get-project.action';
import { getProjectsAction } from '@/modules/projects/actions/get-projects.action';
import type { ProjectDetail } from '@/modules/projects/interfaces/project-detail.interface';
import { projectDetailSchema } from '@/modules/projects/schemas/project-detail.schema';
import { projectListSchema } from '@/modules/projects/schemas/project-list.schema';

export function loadProjects(signal?: AbortSignal) {
  return loadWithOfflineCopy({
    key: offlineKeys.projects(),
    schema: projectListSchema,
    download: () => getProjectsAction(signal),
    signal,
  });
}

export function loadAssignedProjects(signal?: AbortSignal) {
  return loadWithOfflineCopy({
    key: offlineKeys.assignedProjects(),
    schema: projectListSchema,
    download: () => getAssignedProjectsAction(signal),
    signal,
  });
}

export async function loadProjectDetail(projectId: string, signal?: AbortSignal): Promise<ProjectDetail> {
  const session = useSessionStore.getState().session;
  try {
    return await loadWithOfflineCopy({
      key: offlineKeys.projectDetail(projectId),
      schema: projectDetailSchema,
      download: () => getProjectAction(projectId, signal),
      signal,
    });
  } catch (error) {
    if (isProjectAccessDenied(error) && session && isSameSession(session, signal)) {
      const { snapshotRepository } = await import('@/lib/offline/snapshot.repository').catch(() => ({ snapshotRepository: null }));
      await snapshotRepository?.remove(session.userId, offlineKeys.projectDetail(projectId));
    }
    throw error;
  }
}

function isProjectAccessDenied(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 403 || error.status === 404);
}
