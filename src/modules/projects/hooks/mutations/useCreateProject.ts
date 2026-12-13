import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { projectKeys } from '@/lib/query/keys/projects.keys';
import { createProject } from '@/modules/projects/services/create-project.service';

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      Toast.show({ type: 'success', text1: res.message });
    },
    meta: { showsErrorInline: true },
  });
}
