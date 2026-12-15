import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { projectKeys } from '@/lib/query/keys/projects.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import type { CreateProjectPayload } from '@/modules/projects/interfaces/create-project-payload.interface';
import { updateProject } from '@/modules/projects/services/update-project.service';

interface UpdateProjectVariables {
  projectId: string;
  payload: CreateProjectPayload;
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);
  return useMutation({
    mutationFn: ({ projectId, payload }: UpdateProjectVariables) => updateProject(projectId, payload),
    onSuccess: ({ message }, { projectId }) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(userId, projectId), exact: true });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
