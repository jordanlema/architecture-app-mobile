import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

import {
  DECIMAL_PLACES_QUANTITY,
  MAX_PROGRESS_NOTES_LENGTH,
} from '../constants/progress.constants';
import { MESSAGES } from '../../../common/constants/messages';

export class UpdateProgressDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: DECIMAL_PLACES_QUANTITY },
    { message: MESSAGES.progress.quantityInvalid },
  )
  @Min(0.01, { message: MESSAGES.progress.quantityInvalid })
  quantity?: number;

  @IsOptional()
  @IsDateString({}, { message: MESSAGES.progress.dateInvalid })
  recordedAt?: string;

  @IsOptional()
  @IsString({ message: MESSAGES.progress.notesInvalid })
  @MaxLength(MAX_PROGRESS_NOTES_LENGTH, {
    message: MESSAGES.progress.notesTooLong,
  })
  notes?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    Array.isArray(value)
      ? value.map((item: unknown) => String(item))
      : [String(value)],
  )
  @IsArray({ message: MESSAGES.progress.photoListInvalid })
  @IsUUID('4', { each: true, message: MESSAGES.progress.photoSelectionInvalid })
  removedPhotoIds?: string[];
}
