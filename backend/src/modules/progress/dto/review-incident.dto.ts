import { Type } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class ReviewIncidentDto {
  @IsIn(['approve', 'reject'], {
    message: MESSAGES.budget.incidentDecisionInvalid,
  })
  decision!: 'approve' | 'reject';

  @IsOptional()
  @IsString({ message: MESSAGES.budget.incidentReviewRequired })
  @MaxLength(2000, { message: MESSAGES.budget.incidentReviewRequired })
  observation?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 }, { message: MESSAGES.budget.priceInvalid })
  @Min(0, { message: MESSAGES.budget.priceNegative })
  unitPrice?: number;
}
