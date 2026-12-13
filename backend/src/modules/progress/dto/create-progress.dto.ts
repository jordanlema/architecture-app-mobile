import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';
import {
  DECIMAL_PLACES_QUANTITY,
  MAX_PROGRESS_NOTES_LENGTH,
} from '../constants/progress.constants';

export class CreateProgressDto {
  @IsUUID('4', { message: MESSAGES.progress.idempotencyMismatch })
  id!: string;

  @IsUUID('4', { message: MESSAGES.progress.itemNotFound })
  budgetItemId!: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: DECIMAL_PLACES_QUANTITY },
    { message: MESSAGES.progress.quantityInvalid },
  )
  @Min(0.01, { message: MESSAGES.progress.quantityInvalid })
  quantity!: number;

  @IsDateString({}, { message: MESSAGES.progress.dateInvalid })
  recordedAt!: string;

  @IsOptional()
  @IsString({ message: MESSAGES.progress.notesInvalid })
  @MaxLength(MAX_PROGRESS_NOTES_LENGTH, {
    message: MESSAGES.progress.notesTooLong,
  })
  notes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: MESSAGES.progress.latitudeInvalid })
  @Min(-90, { message: MESSAGES.progress.latitudeInvalid })
  @Max(90, { message: MESSAGES.progress.latitudeInvalid })
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: MESSAGES.progress.longitudeInvalid })
  @Min(-180, { message: MESSAGES.progress.longitudeInvalid })
  @Max(180, { message: MESSAGES.progress.longitudeInvalid })
  longitude?: number;
}
