import type { UserRole } from '@/lib/session';

export type ProjectTabKey = 'budget' | 'progress' | 'incidents' | 'expenses' | 'summary';

export interface ProjectTab {
  key: ProjectTabKey;
  label: string;
  isAvailable: boolean;
  roles: UserRole[];
}

// Una pestaña aún no construida se muestra deshabilitada.
export const PROJECT_TABS: ProjectTab[] = [
  { key: 'budget', label: 'Presupuesto', isAvailable: true, roles: ['architect', 'resident'] },
  { key: 'progress', label: 'Avances', isAvailable: true, roles: ['architect', 'resident'] },
  { key: 'incidents', label: 'Imprevistos', isAvailable: true, roles: ['architect', 'resident'] },
  { key: 'expenses', label: 'Gastos', isAvailable: true, roles: ['architect', 'resident'] },
  { key: 'summary', label: 'Resumen', isAvailable: true, roles: ['architect'] },
];
