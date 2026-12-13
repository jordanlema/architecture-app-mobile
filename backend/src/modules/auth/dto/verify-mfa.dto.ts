import { IsString, Matches, MaxLength } from 'class-validator';

import { MESSAGES } from '../../../common/constants/messages';

export class VerifyMfaDto {
  @IsString({ message: MESSAGES.auth.mfaCodeInvalid })
  @Matches(/^\d{6}$/, { message: MESSAGES.auth.mfaCodeInvalid })
  code!: string;
}

export class VerifyMfaChallengeDto extends VerifyMfaDto {
  @IsString({ message: MESSAGES.auth.unauthorized })
  @MaxLength(4096, { message: MESSAGES.auth.unauthorized })
  challengeToken!: string;
}

export class DisableMfaDto extends VerifyMfaDto {
  @IsString({ message: MESSAGES.auth.passwordRequired })
  @MaxLength(72, { message: MESSAGES.auth.passwordTooLong })
  password!: string;
}
