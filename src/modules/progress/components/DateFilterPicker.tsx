import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Button, Modal, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { toLocalDateString } from '@/modules/progress/utils/progress-date';
import type { DateFilterPickerProps } from '@/modules/progress/components/DateFilterPicker.types';

const toLocalDate = (date?: string) => (date ? new Date(`${date}T12:00:00`) : new Date());

// iOS: calendarios en línea dentro de una hoja, uno por extremo del rango.
export function DateFilterPicker({ mode, from, to, onApply, onDismiss }: DateFilterPickerProps) {
  const colors = useThemeColors();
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
        <Button title="Aplicar" onPress={apply} />
        <Button title="Cancelar" color={colors.muted} onPress={onDismiss} />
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
