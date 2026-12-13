import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';
import { MAX_REVIEW_OBSERVATION_LENGTH } from '../constants/progress.constants';

export class ReviewProgressDto {
  @IsIn(['approved', 'returned'], {
    message: MESSAGES.progress.decisionInvalid,
  })
  decision!: 'approved' | 'returned';

  @IsOptional()
  @IsString({ message: MESSAGES.progress.reviewObservationInvalid })
  @MaxLength(MAX_REVIEW_OBSERVATION_LENGTH, {
    message: MESSAGES.progress.reviewObservationTooLong,
  })
  observation?: string;
}
