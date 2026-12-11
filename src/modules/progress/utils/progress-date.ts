import { toLocalDateString, toLocalNoon } from '@/lib/calendar-date';

// Un avance de hoy guarda la hora actual; uno de un día pasado, el mediodía de ese día.
export function toRecordedAt(recordedDate: string, now: Date): string {
  if (recordedDate === toLocalDateString(now)) return now.toISOString();

  return toLocalNoon(recordedDate).toISOString();
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
