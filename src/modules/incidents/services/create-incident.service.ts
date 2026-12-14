import { compressPhoto } from '@/lib/media/compress-photo';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import type { MessageResponse } from '@/lib/api/message-response.schema';
import { createIncidentAction } from '@/modules/incidents/actions/create-incident.action';
import type { CreateIncidentPayload } from '@/modules/incidents/schemas/incident.schema';

export async function createIncident(projectId: string, input: CreateIncidentPayload, photos: LocalPhoto[]): Promise<MessageResponse> {
  const photoUris = await Promise.all(photos.map(compressPhoto));
  return createIncidentAction(projectId, input, photoUris);
}
