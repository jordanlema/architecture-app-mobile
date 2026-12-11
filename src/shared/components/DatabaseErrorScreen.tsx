import { Button, StyleSheet, Text, View } from 'react-native';

import { spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface DatabaseErrorScreenProps {
  onRetry: () => void;
}

export function DatabaseErrorScreen({ onRetry }: DatabaseErrorScreenProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.screen}>
      <Text style={styles.message} accessibilityRole="alert">No se pudo abrir la base de datos local.</Text>
      <Button title="Reintentar" onPress={onRetry} color={colors.primary} />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      backgroundColor: colors.background,
      padding: spacing.lg,
    },
    message: { color: colors.text },
  });
}
