// Fechas de calendario AAAA-MM-DD; minDate y maxDate limitan los días que se pueden elegir.
export interface DatePickerDialogProps {
  value?: string;
  minDate?: string;
  maxDate?: string;
  onSelect: (date: string) => void;
  onDismiss: () => void;
}
