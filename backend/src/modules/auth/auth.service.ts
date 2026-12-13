import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcrypt';
import { Repository } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import { User } from '../users/user.entity';
import { MfaService } from './mfa.service';
import type { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly mfa: MfaService,
  ) {}

  async login(email: string, password: string, dto: LoginDto) {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new UnauthorizedException(MESSAGES.auth.invalidCredentials);
    }
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect(['user.password', 'user.mfaSecret'])
      .where('LOWER(user.email) = LOWER(:email)', { email })
      .getOne();
    if (!user || !user.isActive || !(await compare(password, user.password)))
      throw new UnauthorizedException(MESSAGES.auth.invalidCredentials);

    if (user.mfaEnabled && !dto.mfaCode) {
      return {
        mfaRequired: true,
        challengeToken: await this.mfa.createLoginChallenge(user.id),
      };
    }
    if (user.mfaEnabled && !this.mfa.verifyLoginCode(user, dto.mfaCode ?? '')) {
      throw new UnauthorizedException(MESSAGES.auth.mfaCodeInvalid);
    }

    const token = await this.jwt.signAsync({ sub: user.id, roles: user.roles });
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: user.roles,
      },
    };
  }
}
