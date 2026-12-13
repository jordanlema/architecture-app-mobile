import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { incidentsResponseSchema } from '@/modules/incidents/schemas/incident.schema';
import type { Incident } from '@/modules/incidents/schemas/incident.schema';

export async function getIncidentsAction(projectId: string, signal?: AbortSignal): Promise<Incident[]> {
  const response = await api.get<unknown>(`/projects/${projectId}/incidents`, { signal });
  return parseResponse(incidentsResponseSchema, response.data, 'El servidor devolvió imprevistos inválidos.').data;
}
