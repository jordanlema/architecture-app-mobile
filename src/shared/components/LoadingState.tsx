import { ActivityIndicator, StyleSheet } from 'react-native';

import { useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

// Full-screen loading indicator. Replaces { flex: 1 } + ActivityIndicator repeated across screens.
export function LoadingState() {
  const styles = useThemedStyles(createStyles);
  return <ActivityIndicator style={styles.loader} />;
}

function createStyles(_colors: ThemeColors) {
  return StyleSheet.create({
    loader: { flex: 1 },
  });
}
