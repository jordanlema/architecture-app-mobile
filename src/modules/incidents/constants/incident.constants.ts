export const INCIDENT_UNITS = [
  'u', 'un', 'und', 'unidad', 'm', 'm2', 'm3', 'kg', 'g', 'lb', 'qq', 'ton', 'l', 'lt', 'gal', 'saco',
  'h', 'hr', 'jornal', 'dia', 'mes', 'punto', 'viaje', 'global',
] as const;

export const INCIDENT_STATUS_LABELS = {
  reported: 'Pendiente de revisión',
  budgeted: 'Incorporado al presupuesto',
  rejected: 'Rechazado',
} as const;
