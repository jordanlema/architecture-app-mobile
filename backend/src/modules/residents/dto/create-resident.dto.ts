import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  PASSWORD_PATTERN,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '../password-policy';
import { MESSAGES } from '../../../common/constants/messages';

export class CreateResidentDto {
  @IsString({ message: MESSAGES.residents.nameRequired })
  @MinLength(1, { message: MESSAGES.residents.nameRequired })
  @MaxLength(160, { message: MESSAGES.residents.nameTooLong })
  fullName!: string;

  @IsEmail({}, { message: MESSAGES.auth.emailInvalid })
  @MaxLength(254, { message: MESSAGES.auth.emailTooLong })
  email!: string;

  @IsString({ message: MESSAGES.residents.passwordPolicy })
  @MinLength(PASSWORD_MIN_LENGTH, {
    message: MESSAGES.residents.passwordPolicy,
  })
  @MaxLength(PASSWORD_MAX_LENGTH, {
    message: MESSAGES.residents.passwordTooLong,
  })
  @Matches(PASSWORD_PATTERN, { message: MESSAGES.residents.passwordPolicy })
  password!: string;
}
