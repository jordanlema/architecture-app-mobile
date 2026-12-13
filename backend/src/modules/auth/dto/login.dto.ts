import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class LoginDto {
  @IsEmail({}, { message: MESSAGES.auth.emailInvalid })
  @MaxLength(254, { message: MESSAGES.auth.emailTooLong })
  email!: string;

  @IsString({ message: MESSAGES.auth.passwordRequired })
  @MinLength(1, { message: MESSAGES.auth.passwordRequired })
  @MaxLength(72, { message: MESSAGES.auth.passwordTooLong })
  password!: string;

  @IsOptional()
  @IsString({ message: MESSAGES.auth.mfaCodeInvalid })
  @Matches(/^\d{6}$/, { message: MESSAGES.auth.mfaCodeInvalid })
  mfaCode?: string;
}
