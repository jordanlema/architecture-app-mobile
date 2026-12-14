export const INCIDENT_UNITS = [
  'u', 'un', 'und', 'unidad', 'm', 'm2', 'm3', 'kg', 'g', 'lb', 'qq', 'ton', 'l', 'lt', 'gal', 'saco',
  'h', 'hr', 'jornal', 'dia', 'mes', 'punto', 'viaje', 'global',
] as const;

export const INCIDENT_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

export const INCIDENT_SEVERITY_LABELS = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
} as const;

export const INCIDENT_MAX_PHOTOS = 6;

export const INCIDENT_PHOTO_PERMISSION_MESSAGE = 'Activa el permiso de fotos en los ajustes del teléfono para adjuntarlas al imprevisto.';

export const INCIDENT_STATUS_LABELS = {
  reported: 'Pendiente de revisión',
  budgeted: 'Aprobado por arquitecto',
  rejected: 'Rechazado',
} as const;
