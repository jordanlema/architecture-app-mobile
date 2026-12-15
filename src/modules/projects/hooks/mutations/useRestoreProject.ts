import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { projectKeys } from '@/lib/query/keys/projects.keys';
import { restoreProject } from '@/modules/projects/services/restore-project.service';

export function useRestoreProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreProject,
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
