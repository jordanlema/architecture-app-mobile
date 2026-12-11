import type { LocationResult } from '@/lib/location';

type MissingLocationStatus = Exclude<LocationResult['status'], 'captured'>;

export const LOCATION_REQUIRED_MESSAGES: Record<MissingLocationStatus, string> = {
  denied: 'Para registrar el avance debes permitir el acceso a la ubicación.',
  unavailable: 'No se pudo obtener la ubicación. Activa el GPS e intenta de nuevo.',
};

// Las mismas reglas que valida el backend al recibir el avance.
export const PROGRESS_DATE_MESSAGES = {
  inFuture: 'La fecha del avance no puede estar en el futuro',
  beforeProjectStart: 'La fecha del avance no puede ser anterior al inicio de la obra',
} as const;

export const NO_SESSION_MESSAGE = 'Tu sesión terminó. Inicia sesión de nuevo para registrar el avance.';

// Debe coincidir con MAX_PHOTOS_PER_ENTRY del backend.
export const MAX_PROGRESS_PHOTOS = 3;
// El avance viaja con hasta tres fotos comprimidas: más margen que el timeout general.
export const PROGRESS_REQUEST_TIMEOUT_MS = 60000;

export const PENDING_PROGRESS_MESSAGES = {
  saved: 'Avance guardado',
  sending: 'Se está enviando al servidor.',
  waitingConnection: 'Se enviará cuando haya conexión.',
  rejected: 'El servidor rechazó avances guardados',
  reviewRejected: 'Revísalos en la pestaña de avances de la obra.',
} as const;
