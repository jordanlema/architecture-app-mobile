import { createHash } from 'node:crypto';

import type { CreateProgressDto } from '../dto/create-progress.dto';

export function createProgressHash(
  dto: CreateProgressDto,
  photos: Express.Multer.File[],
): string {
  const hash = createHash('sha256');
  hash.update(
    JSON.stringify({
      id: dto.id,
      budgetItemId: dto.budgetItemId,
      quantity: dto.quantity,
      recordedAt: dto.recordedAt,
      notes: dto.notes ?? null,
      latitude: dto.latitude ?? null,
      longitude: dto.longitude ?? null,
    }),
  );
  photos.forEach((photo) => {
    hash.update(photo.mimetype);
    hash.update(photo.buffer);
  });
  return hash.digest('hex');
}
