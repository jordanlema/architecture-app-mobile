import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface EmptyBudgetProps {
  onLoadBudget?: () => void;
}

export function EmptyBudget({ onLoadBudget }: EmptyBudgetProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Esta obra aún no tiene presupuesto cargado.</Text>
      {onLoadBudget && (
        <>
          <Pressable onPress={onLoadBudget} accessibilityRole="button" style={styles.button}>
            <Text style={styles.buttonLabel}>Cargar presupuesto</Text>
          </Pressable>
          <Text style={styles.hint}>
            Elige un .xlsx con la hoja PRESUPUESTO y las columnas CATEGORIA, CODIGO, DESCRIPCION, UNIDAD,
            CANTIDAD y PRECIO_UNITARIO.
          </Text>
        </>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { gap: spacing.md, paddingVertical: spacing.xxl, alignItems: 'center' },
    text: { color: colors.muted, textAlign: 'center' },
    button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primary },
    buttonLabel: { color: colors.onPrimary, fontSize: fontSize.label, fontWeight: '600' },
    hint: { color: colors.muted, fontSize: fontSize.caption, textAlign: 'center' },
  });
}
