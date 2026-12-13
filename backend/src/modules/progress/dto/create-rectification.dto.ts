import { IsString, MaxLength, MinLength } from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';
import { MAX_REVIEW_OBSERVATION_LENGTH } from '../constants/progress.constants';
import { UpdateProgressDto } from './update-progress.dto';

export class CreateRectificationDto extends UpdateProgressDto {
  @IsString({ message: MESSAGES.progress.rectificationReasonRequired })
  @MinLength(2, { message: MESSAGES.progress.rectificationReasonRequired })
  @MaxLength(MAX_REVIEW_OBSERVATION_LENGTH, {
    message: MESSAGES.progress.rectificationReasonRequired,
  })
  reason!: string;
}
