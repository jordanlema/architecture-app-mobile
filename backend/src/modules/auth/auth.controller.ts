import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/constants/messages';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage(MESSAGES.auth.loginSuccess)
  login(@Body() dto: LoginDto) {
    return this.authService.login(
      dto.email.trim().toLowerCase(),
      dto.password,
      dto,
    );
  }
}
