import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { toLocalDateString, toLocalNoon } from '@/lib/calendar-date';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { DateFilterPickerProps } from '@/modules/progress/components/DateFilterPicker.types';
import { AppButton } from '@/shared/components/AppButton';

const toLocalDate = (date?: string) => (date ? toLocalNoon(date) : new Date());

// iOS: calendarios en línea dentro de una hoja, uno por extremo del rango.
export function DateFilterPicker({ mode, from, to, onApply, onDismiss }: DateFilterPickerProps) {
  const styles = useThemedStyles(createStyles);
  const [start, setStart] = useState(() => toLocalDate(from));
  const [end, setEnd] = useState(() => toLocalDate(to));
  const today = new Date();

  const apply = () => {
    const startDate = toLocalDateString(start);
    onApply(startDate, mode === 'day' ? startDate : toLocalDateString(end));
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={styles.backdrop} />
      <View style={styles.sheet}>
        <Text style={styles.label}>{mode === 'day' ? 'Fecha' : 'Desde'}</Text>
        <DateTimePicker value={start} mode="date" display="inline" maximumDate={today}
          onValueChange={(_event, date) => setStart(date)} />
        {mode === 'range' && (
          <>
            <Text style={styles.label}>Hasta</Text>
            <DateTimePicker value={end} mode="date" display="inline" minimumDate={start} maximumDate={today}
              onValueChange={(_event, date) => setEnd(date)} />
          </>
        )}
        <AppButton label="Aplicar" onPress={apply} />
        <AppButton label="Cancelar" variant="secondary" onPress={onDismiss} />
      </View>
    </Modal>
  );
}

const BACKDROP_OPACITY = 0.3;

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: colors.backdrop, opacity: BACKDROP_OPACITY },
    sheet: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.sm },
    label: { fontSize: fontSize.section, fontWeight: '600', color: colors.text },
  });
}
