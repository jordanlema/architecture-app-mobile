import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { incidentKeys } from '@/lib/query/keys/incidents.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { createIncidentAction } from '@/modules/incidents/actions/create-incident.action';
import type { CreateIncidentPayload } from '@/modules/incidents/schemas/incident.schema';

export function useCreateIncident(projectId: string) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: (input: CreateIncidentPayload) => createIncidentAction(projectId, input),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: incidentKeys.project(userId, projectId) });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
