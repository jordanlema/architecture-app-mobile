import { DatePickerDialog as MaterialDatePickerDialog, Host } from '@expo/ui/jetpack-compose';

import { toLocalNoon } from '@/lib/calendar-date';
import type { DatePickerDialogProps } from '@/shared/components/DatePickerDialog.types';

// El diálogo de Material entrega el día en UTC: AAAA-MM-DD se convierte sin pasar por la zona del teléfono.
const toUtcDay = (date?: string) => (date ? `${date}T00:00:00.000Z` : null);
const toCalendarDate = (date: Date) => date.toISOString().slice(0, 10);

export function DatePickerDialog({ value, minDate, maxDate, onSelect, onDismiss }: DatePickerDialogProps) {
  const selectableDates = {
    start: minDate ? toLocalNoon(minDate) : undefined,
    end: maxDate ? toLocalNoon(maxDate) : undefined,
  };

  return (
    <Host matchContents>
      <MaterialDatePickerDialog
        initialDate={toUtcDay(value)}
        selectableDates={selectableDates}
        confirmButtonLabel="Aceptar"
        dismissButtonLabel="Cancelar"
        onDateSelected={(date) => onSelect(toCalendarDate(date))}
        onDismissRequest={onDismiss}
      />
    </Host>
  );
}
