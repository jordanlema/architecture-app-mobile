import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Button, Modal, StyleSheet, View } from 'react-native';

import { toLocalDateString, toLocalNoon } from '@/lib/calendar-date';
import { spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { DatePickerDialogProps } from '@/shared/components/DatePickerDialog.types';

const BACKDROP_OPACITY = 0.3;

// iOS: calendario en línea dentro de una hoja inferior.
export function DatePickerDialog({ value, minDate, maxDate, onSelect, onDismiss }: DatePickerDialogProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [selected, setSelected] = useState(() => (value ? toLocalNoon(value) : new Date()));

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={styles.backdrop} />
      <View style={styles.sheet}>
        <DateTimePicker
          value={selected}
          mode="date"
          display="inline"
          minimumDate={minDate ? toLocalNoon(minDate) : undefined}
          maximumDate={maxDate ? toLocalNoon(maxDate) : undefined}
          onValueChange={(_event, date) => setSelected(date)}
        />
        <Button title="Aceptar" onPress={() => onSelect(toLocalDateString(selected))} />
        <Button title="Cancelar" color={colors.muted} onPress={onDismiss} />
      </View>
    </Modal>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: colors.backdrop, opacity: BACKDROP_OPACITY },
    sheet: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.sm },
  });
}
