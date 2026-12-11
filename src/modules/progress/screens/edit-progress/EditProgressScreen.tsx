import { useLocalSearchParams, useRouter } from 'expo-router';
import { useProgressEntry } from '@/modules/progress/hooks/queries/useProgressEntry';
import { EditProgressContent } from '@/modules/progress/screens/edit-progress/EditProgressContent';
import { LoadErrorState } from '@/shared/components/LoadErrorState';
import { LoadingState } from '@/shared/components/LoadingState';

export function EditProgressScreen() {
  const router = useRouter();
  const { projectId, progressId } = useLocalSearchParams<{ projectId: string; progressId: string }>();
  const { data, isLoading, error, refetch } = useProgressEntry(projectId, progressId);

  if (isLoading) return <LoadingState />;

  if (!data) {
    return (
      <LoadErrorState
        message={error?.message ?? 'No se encontró el avance.'}
        onRetry={() => void refetch()}
        onBack={() => router.back()}
      />
    );
  }

  return <EditProgressContent projectId={projectId} entry={data.entry} defaultValues={data.defaultValues} />;
}
