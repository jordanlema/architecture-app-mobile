import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCalendarDate } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { DatePickerDialog } from '@/shared/components/DatePickerDialog';

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  error?: string;
}

// Campo de fecha: muestra el día elegido y abre el calendario al tocarlo.
export function DateField({
  label, value, onChange, placeholder = 'Selecciona una fecha', minDate, maxDate, error,
}: DateFieldProps) {
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);

  const select = (date: string) => {
    setIsOpen(false);
    onChange(date);
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatCalendarDate(value) : placeholder}`}
        onPress={() => setIsOpen(true)}
        style={[styles.input, error ? styles.inputError : undefined]}
      >
        <Text style={value ? styles.value : styles.placeholder}>
          {value ? formatCalendarDate(value) : placeholder}
        </Text>
      </Pressable>
      {error && <Text style={styles.error}>{error}</Text>}
      {isOpen && (
        <DatePickerDialog
          value={value || undefined}
          minDate={minDate}
          maxDate={maxDate}
          onSelect={select}
          onDismiss={() => setIsOpen(false)}
        />
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    field: { gap: spacing.xs },
    label: { color: colors.text, fontSize: fontSize.caption, fontWeight: '500' },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      padding: spacing.md,
      minHeight: 48,
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    inputError: { borderColor: colors.danger },
    value: { color: colors.text },
    placeholder: { color: colors.muted },
    error: { color: colors.danger, fontSize: fontSize.caption },
  });
}
