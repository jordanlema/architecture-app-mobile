import { Stack } from 'expo-router';

import { useDatabaseReady } from '@/lib/db/useDatabaseReady';
import { useThemeColors } from '@/lib/theme';
import { usePendingProgressSync } from '@/modules/progress/hooks/usePendingProgressSync';
import { DatabaseErrorScreen } from '@/shared/components/DatabaseErrorScreen';

export default function AppLayout() {
  const { isReady, error, retry } = useDatabaseReady();
  const colors = useThemeColors();
  usePendingProgressSync();

  if (error) return <DatabaseErrorScreen onRetry={retry} />;
  if (!isReady) return null;

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
