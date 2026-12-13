import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class ReviewExpenseDto {
  @IsIn(['approved', 'rejected'], { message: MESSAGES.expenses.statusInvalid })
  decision!: 'approved' | 'rejected';

  @IsOptional()
  @IsString({ message: MESSAGES.expenses.reviewReasonRequired })
  @MaxLength(2000, { message: MESSAGES.expenses.reviewReasonRequired })
  observation?: string;
}
