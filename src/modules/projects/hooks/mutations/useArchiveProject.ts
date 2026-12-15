import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { projectKeys } from '@/lib/query/keys/projects.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import { archiveProject } from '@/modules/projects/services/archive-project.service';

export function useArchiveProject(projectId: string) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: () => archiveProject(projectId),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(userId, projectId), exact: true });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
