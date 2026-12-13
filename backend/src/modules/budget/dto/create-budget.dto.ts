import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class CreateBudgetItemDto {
  @IsOptional()
  @IsString({ message: MESSAGES.budget.codeInvalid })
  @MaxLength(80, { message: MESSAGES.budget.codeTooLong })
  code?: string;

  @IsString({ message: MESSAGES.budget.descriptionRequired })
  @MinLength(1, { message: MESSAGES.budget.descriptionRequired })
  @MaxLength(240, { message: MESSAGES.budget.descriptionTooLong })
  description!: string;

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

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 4 }, { message: MESSAGES.budget.priceInvalid })
  @Min(0, { message: MESSAGES.budget.priceNegative })
  unitPrice!: number;
}

export class CreateBudgetCategoryDto {
  @IsString({ message: MESSAGES.budget.categoryRequired })
  @MinLength(1, { message: MESSAGES.budget.categoryRequired })
  @MaxLength(120, {
    message: MESSAGES.budget.categoryTooLong,
  })
  name!: string;

  @IsArray({ message: MESSAGES.budget.categoryItemsInvalid })
  @ArrayMinSize(1, { message: MESSAGES.budget.categoryItemsRequired })
  @ArrayMaxSize(500, {
    message: MESSAGES.budget.categoryItemsMaximum,
  })
  @ValidateNested({ each: true })
  @Type(() => CreateBudgetItemDto)
  items!: CreateBudgetItemDto[];
}

export class CreateBudgetDto {
  @IsArray({ message: MESSAGES.budget.categoriesInvalid })
  @ArrayMinSize(1, { message: MESSAGES.budget.categoriesRequired })
  @ArrayMaxSize(100, {
    message: MESSAGES.budget.categoriesMaximum,
  })
  @ValidateNested({ each: true })
  @Type(() => CreateBudgetCategoryDto)
  categories!: CreateBudgetCategoryDto[];
}
