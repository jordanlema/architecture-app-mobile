import { api } from '@/lib/api/client';
import { parseResponse } from '@/lib/api/parse-response';
import { residentResponseSchema } from '@/modules/residents/schemas/resident.schema';
import type { Resident } from '@/modules/residents/interfaces/resident.interface';

export async function getResidentAction(residentId: string, signal?: AbortSignal): Promise<Resident> {
  const response = await api.get<unknown>(`/residents/${residentId}`, { signal });
  return parseResponse(
    residentResponseSchema,
    response.data,
    'El servidor devolvió un residente inválido.',
  ).data;
}
