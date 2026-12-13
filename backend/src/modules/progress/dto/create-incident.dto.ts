import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class CreateIncidentDto {
  @IsString({ message: MESSAGES.budget.incidentReasonRequired })
  @MinLength(2, { message: MESSAGES.budget.incidentReasonRequired })
  @MaxLength(160, { message: MESSAGES.projects.nameTooLong })
  title!: string;

  @IsString({ message: MESSAGES.budget.incidentReasonRequired })
  @MinLength(2, { message: MESSAGES.budget.incidentReasonRequired })
  @MaxLength(2000, { message: MESSAGES.budget.incidentReasonRequired })
  reason!: string;

  @IsDateString({}, { message: MESSAGES.progress.dateInvalid })
  discoveredAt!: string;

  @IsString({ message: MESSAGES.budget.incidentCategoryRequired })
  @MinLength(1, { message: MESSAGES.budget.incidentCategoryRequired })
  @MaxLength(120, { message: MESSAGES.budget.categoryTooLong })
  proposedCategory!: string;

  @IsString({ message: MESSAGES.budget.incidentDescriptionRequired })
  @MinLength(1, { message: MESSAGES.budget.incidentDescriptionRequired })
  @MaxLength(240, { message: MESSAGES.budget.descriptionTooLong })
  proposedDescription!: string;

  @IsString({ message: MESSAGES.budget.unitRequired })
  @MinLength(1, { message: MESSAGES.budget.unitRequired })
  @MaxLength(20, { message: MESSAGES.budget.unitTooLong })
  unit!: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 4 },
    { message: MESSAGES.budget.quantityInvalid },
  )
  @Min(0.0001, { message: MESSAGES.budget.quantityMinimum })
  quantity!: number;
}
