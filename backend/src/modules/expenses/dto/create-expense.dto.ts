import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class CreateExpenseDto {
  @IsUUID('4', { message: MESSAGES.expenses.categoryRequired })
  categoryId!: string;

  @IsString({ message: MESSAGES.expenses.descriptionRequired })
  @MinLength(2, { message: MESSAGES.expenses.descriptionRequired })
  @MaxLength(240, { message: MESSAGES.expenses.descriptionRequired })
  description!: string;

  @IsOptional()
  @IsString({ message: MESSAGES.expenses.descriptionRequired })
  @MaxLength(180, { message: MESSAGES.expenses.descriptionRequired })
  vendor?: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: MESSAGES.expenses.amountInvalid },
  )
  @Min(0.01, { message: MESSAGES.expenses.amountInvalid })
  amount!: number;

  @IsDateString({ strict: true }, { message: MESSAGES.expenses.dateInvalid })
  spentAt!: string;
}
