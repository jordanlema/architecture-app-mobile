import {
  IsDateString,
  IsInt,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class CreateProjectDto {
  @IsString({ message: MESSAGES.projects.nameRequired })
  @MinLength(2, { message: MESSAGES.projects.nameTooShort })
  @MaxLength(160, { message: MESSAGES.projects.nameTooLong })
  name!: string;

  @IsString({ message: MESSAGES.projects.locationRequired })
  @MinLength(2, { message: MESSAGES.projects.locationTooShort })
  @MaxLength(200, { message: MESSAGES.projects.locationTooLong })
  location!: string;

  @IsString({ message: MESSAGES.projects.clientRequired })
  @MinLength(2, { message: MESSAGES.projects.clientTooShort })
  @MaxLength(160, { message: MESSAGES.projects.clientTooLong })
  client!: string;

  @IsDateString({ strict: true }, { message: MESSAGES.projects.dateInvalid })
  startDate!: string;

  @IsInt({ message: MESSAGES.projects.durationInteger })
  @Min(1, { message: MESSAGES.projects.durationMinimum })
  @Max(3650, { message: MESSAGES.projects.durationMaximum })
  durationDays!: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: MESSAGES.projects.budgetInvalid },
  )
  @Min(0, { message: MESSAGES.projects.budgetNegative })
  totalBudget!: number;
}
