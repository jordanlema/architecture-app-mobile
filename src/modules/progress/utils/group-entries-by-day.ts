import { toLocalDateString } from '@/lib/calendar-date';
import { addDays } from '@/modules/progress/utils/progress-date';
import type { ProgressDaySection, ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';

function dayTitle(day: string, now: Date): string {
  if (day === toLocalDateString(now)) return 'Hoy';
  if (day === toLocalDateString(addDays(now, -1))) return 'Ayer';

  return new Date(`${day}T12:00:00`).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
}

// Las entradas llegan ordenadas por fecha descendente desde el backend.
export function groupEntriesByDay(entries: ProgressEntry[], now: Date): ProgressDaySection[] {
  const sections: ProgressDaySection[] = [];

  for (const entry of entries) {
    const title = dayTitle(toLocalDateString(new Date(entry.recordedAt)), now);
    const last = sections.at(-1);
    if (last?.title === title) {
      last.data.push(entry);
    } else {
      sections.push({ title, data: [entry] });
    }
  }
  return sections;
}
