// Fechas de calendario AAAA-MM-DD en la zona horaria del teléfono.

const pad = (value: number): string => String(value).padStart(2, '0');

export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Mediodía local: un cambio de zona u hora de verano no mueve la fecha a otro día.
export function toLocalNoon(calendarDate: string): Date {
  return new Date(`${calendarDate}T12:00:00`);
}
