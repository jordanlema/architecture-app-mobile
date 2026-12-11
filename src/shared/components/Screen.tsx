import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

export type ScreenVariant =
  // Uniform horizontal padding and top offset; for screens with fixed content.
  | 'padded'
  // No padding: the child manages its own spacing (e.g. FlatList or ScrollView with contentContainerStyle).
  | 'full';

interface ScreenProps {
  children: ReactNode;
  variant?: ScreenVariant;
}

// Base screen container: theme background and safe area.
// 'padded' replaces the { flex: 1, padding: spacing.lg, paddingTop: spacing.screenTop } pattern
// repeated across module screens.
export function Screen({ children, variant = 'padded' }: ScreenProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={[styles.content, variant === 'padded' && styles.padded]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, backgroundColor: colors.background },
    padded: { padding: spacing.lg, paddingTop: spacing.screenTop },
  });
}
