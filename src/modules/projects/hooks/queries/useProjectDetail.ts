import { useQuery } from '@tanstack/react-query';

import { OFFLINE_QUERY_OPTIONS } from '@/lib/offline/offline-query-options';
import { projectKeys } from '@/lib/query/keys/projects.keys';
import { selectIsArchitect, selectUserId, useSessionStore } from '@/lib/session';
import { loadProjectDetail } from '@/modules/projects/services/project-offline.service';

export function useProjectDetail(id: string) {
  const userId = useSessionStore(selectUserId);
  const isArchitect = useSessionStore(selectIsArchitect);

  return useQuery({
    queryKey: projectKeys.detail(userId, id),
    queryFn: ({ signal }) => loadProjectDetail(id, signal),
    enabled: isArchitect && userId !== null && Boolean(id),
    ...OFFLINE_QUERY_OPTIONS,
  });
}
