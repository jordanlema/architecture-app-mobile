import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { incidentKeys } from '@/lib/query/keys/incidents.keys';
import { progressKeys } from '@/lib/query/keys/progress.keys';
import { projectKeys } from '@/lib/query/keys/projects.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { reviewIncidentAction } from '@/modules/incidents/actions/review-incident.action';
import type { ReviewIncidentPayload } from '@/modules/incidents/schemas/incident.schema';

interface ReviewIncidentInput {
  incidentId: string;
  input: ReviewIncidentPayload;
}

export function useReviewIncident(projectId: string) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: ({ incidentId, input }: ReviewIncidentInput) => reviewIncidentAction(projectId, incidentId, input),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: incidentKeys.project(userId, projectId) });
      void queryClient.invalidateQueries({ queryKey: progressKeys.project(userId, projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(userId, projectId), exact: true });
      void queryClient.invalidateQueries({ queryKey: projectKeys.overview(userId) });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
