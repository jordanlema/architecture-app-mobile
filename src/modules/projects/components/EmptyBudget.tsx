import { StyleSheet, Text } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { AppButton } from '@/shared/components/AppButton';
import { EmptyState } from '@/shared/components/EmptyState';

interface EmptyBudgetProps {
  onLoadBudget?: () => void;
}

export function EmptyBudget({ onLoadBudget }: EmptyBudgetProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <>
      <EmptyState message="Esta obra aún no tiene presupuesto cargado." />
      {onLoadBudget && (
        <>
          <AppButton label="Cargar presupuesto" onPress={onLoadBudget} />
          <Text style={styles.hint}>
            Elige un .xlsx con la hoja PRESUPUESTO y las columnas CATEGORIA, CODIGO, DESCRIPCION, UNIDAD,
            CANTIDAD y PRECIO_UNITARIO.
          </Text>
        </>
      )}
    </>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    hint: { color: colors.muted, fontSize: fontSize.caption, textAlign: 'center', marginTop: spacing.xs },
  });
}
