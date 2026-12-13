import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

import { progressKeys } from '@/lib/query/keys/progress.keys';
import { projectKeys } from '@/lib/query/keys/projects.keys';
import { selectUserId, useSessionStore } from '@/lib/session';
import type { PhotoChanges } from '@/modules/progress/interfaces/photo-changes.interface';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';
import type { ProgressFormValues } from '@/modules/progress/schemas/progress-form.schema';
import type { RectificationFormValues } from '@/modules/progress/schemas/rectification.schema';
import { createRectification } from '@/modules/progress/services/create-rectification.service';

interface CreateRectificationInput {
  progress: ProgressFormValues;
  rectification: RectificationFormValues;
  photoChanges: PhotoChanges;
}

export function useCreateRectification(projectId: string, entry: ProgressEntry) {
  const queryClient = useQueryClient();
  const userId = useSessionStore(selectUserId);

  return useMutation({
    mutationFn: ({ progress, rectification, photoChanges }: CreateRectificationInput) =>
      createRectification(projectId, entry, progress, rectification, photoChanges),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: progressKeys.project(userId, projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.overview(userId) });
      Toast.show({ type: 'success', text1: message });
    },
  });
}
