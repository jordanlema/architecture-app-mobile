import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface ProgressEmptyStateProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function ProgressEmptyState({ hasActiveFilters, onClearFilters }: ProgressEmptyStateProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{hasActiveFilters ? 'No hay avances con estos filtros' : 'Aún no hay avances registrados'}</Text>
      <Text style={styles.message}>
        {hasActiveFilters
          ? 'Prueba con otra fecha, categoría o rubro, o quita los filtros para ver todos los informes.'
          : 'Cuando se registre el primer informe de avance, aparecerá aquí.'}
      </Text>
      {hasActiveFilters && (
        <Pressable onPress={onClearFilters} accessibilityRole="button" style={styles.clearButton}>
          <Text style={styles.clearLabel}>Quitar filtros</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.sm, paddingVertical: spacing.lg },
    title: { color: colors.text, fontSize: fontSize.bodyLg, fontWeight: '600' },
    message: { color: colors.muted, lineHeight: 20 },
    clearButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.primarySurface },
    clearLabel: { color: colors.primary, fontWeight: '600' },
  });
}
