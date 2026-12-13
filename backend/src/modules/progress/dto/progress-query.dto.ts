import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';
import {
  DEFAULT_PROGRESS_PAGE_SIZE,
  MAX_PROGRESS_PAGE_SIZE,
} from '../constants/progress.constants';

export class ProgressQueryDto {
  @IsOptional()
  @IsUUID('4', { message: MESSAGES.progress.itemNotFound })
  budgetItemId?: string;

  @IsOptional()
  @IsUUID('4', { message: MESSAGES.progress.itemNotFound })
  categoryId?: string;

  @IsOptional()
  @IsUUID('4', { message: MESSAGES.progress.authorOnly })
  recordedById?: string;

  @IsOptional()
  @IsDateString({ strict: true }, { message: MESSAGES.progress.dateInvalid })
  from?: string;

  @IsOptional()
  @IsDateString({ strict: true }, { message: MESSAGES.progress.dateInvalid })
  to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PROGRESS_PAGE_SIZE)
  limit = DEFAULT_PROGRESS_PAGE_SIZE;
}
