import { useQuery } from '@tanstack/react-query';

import { incidentKeys } from '@/lib/query/keys/incidents.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { getIncidentsAction } from '@/modules/incidents/actions/get-incidents.action';

export function useIncidents(projectId: string) {
  const userId = useSessionStore(selectUserId);
  return useQuery({
    queryKey: incidentKeys.project(userId, projectId),
    queryFn: ({ signal }) => getIncidentsAction(projectId, signal),
    enabled: userId !== null && Boolean(projectId),
  });
}
