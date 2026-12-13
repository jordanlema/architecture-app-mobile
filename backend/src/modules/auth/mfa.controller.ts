import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { AuthenticatedUser } from './interfaces/authenticated-user.interface';
import {
  DisableMfaDto,
  VerifyMfaChallengeDto,
  VerifyMfaDto,
} from './dto/verify-mfa.dto';
import { MfaService } from './mfa.service';

@Controller('auth/mfa')
export class MfaController {
  constructor(private readonly mfa: MfaService) {}

  @Get('status')
  @UseGuards(JwtAuthGuard)
  status(@CurrentUser() user: AuthenticatedUser) {
    return this.mfa.getStatus(user.id);
  }

  @Post('setup')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage(MESSAGES.auth.mfaSetupStarted)
  setup(@CurrentUser() user: AuthenticatedUser) {
    return this.mfa.beginSetup(user.id);
  }

  @Post('enable')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage(MESSAGES.auth.mfaEnabled)
  enable(@CurrentUser() user: AuthenticatedUser, @Body() dto: VerifyMfaDto) {
    return this.mfa.enable(user.id, dto.code);
  }

  @Post('disable')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage(MESSAGES.auth.mfaDisabled)
  disable(@CurrentUser() user: AuthenticatedUser, @Body() dto: DisableMfaDto) {
    return this.mfa.disable(user.id, dto.password, dto.code);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage(MESSAGES.auth.loginSuccess)
  verify(@Body() dto: VerifyMfaChallengeDto) {
    return this.mfa.completeLogin(dto.challengeToken, dto.code);
  }
}
