import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare } from 'bcrypt';
import { Repository } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import { User } from '../users/user.entity';
import type { AuthenticatedUser } from './interfaces/authenticated-user.interface';
import {
  decryptMfaSecret,
  encryptMfaSecret,
  generateTotpSecret,
  toOtpAuthUri,
  verifyTotp,
} from './utils/mfa-crypto';

const MFA_CHALLENGE_TTL_SECONDS = 300;

@Injectable()
export class MfaService {
  private readonly encryptionKey: Buffer;

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.encryptionKey = Buffer.from(
      config.getOrThrow<string>('MFA_ENCRYPTION_KEY'),
      'base64',
    );
  }

  async beginSetup(userId: string) {
    const user = await this.users.findOneByOrFail({ id: userId });
    if (user.mfaEnabled)
      throw new ConflictException(MESSAGES.auth.mfaAlreadyEnabled);
    const secret = generateTotpSecret();
    user.pendingMfaSecret = encryptMfaSecret(secret, this.encryptionKey);
    await this.users.save(user);
    return { secret, otpauthUri: toOtpAuthUri(secret, user.email) };
  }

  async getStatus(userId: string): Promise<{ enabled: boolean }> {
    const user = await this.users.findOneByOrFail({ id: userId });
    return { enabled: user.mfaEnabled };
  }

  async enable(userId: string, code: string): Promise<void> {
    const user = await this.loadSecretUser(userId);
    if (!user.pendingMfaSecret) {
      throw new BadRequestException(MESSAGES.auth.mfaSetupRequired);
    }
    const secret = decryptMfaSecret(user.pendingMfaSecret, this.encryptionKey);
    if (!verifyTotp(secret, code)) {
      throw new UnauthorizedException(MESSAGES.auth.mfaCodeInvalid);
    }
    user.mfaSecret = user.pendingMfaSecret;
    user.pendingMfaSecret = null;
    user.mfaEnabled = true;
    await this.users.save(user);
  }

  async disable(userId: string, password: string, code: string): Promise<void> {
    const user = await this.loadSecretUser(userId);
    const passwordHash = await this.passwordHash(userId);
    const isPasswordValid = await compare(password, passwordHash);
    const isCodeValid =
      user.mfaSecret && this.verifyStoredSecret(user.mfaSecret, code);
    if (!isPasswordValid || !isCodeValid) {
      throw new UnauthorizedException(MESSAGES.auth.invalidCredentials);
    }
    user.mfaSecret = null;
    user.pendingMfaSecret = null;
    user.mfaEnabled = false;
    await this.users.save(user);
  }

  createLoginChallenge(userId: string): Promise<string> {
    return this.jwt.signAsync(
      { sub: userId, type: 'mfa_challenge' },
      { expiresIn: MFA_CHALLENGE_TTL_SECONDS },
    );
  }

  verifyLoginCode(user: User, code: string): boolean {
    return Boolean(
      user.mfaSecret && this.verifyStoredSecret(user.mfaSecret, code),
    );
  }

  async completeLogin(challengeToken: string, code: string) {
    const payload = await this.verifyChallengeToken(challengeToken);
    const user = await this.loadSecretUser(payload.sub);
    if (!user.isActive || !user.mfaEnabled || !user.mfaSecret) {
      throw new UnauthorizedException(MESSAGES.auth.unauthorized);
    }
    if (!this.verifyStoredSecret(user.mfaSecret, code)) {
      throw new UnauthorizedException(MESSAGES.auth.mfaCodeInvalid);
    }
    const token = await this.jwt.signAsync({ sub: user.id, roles: user.roles });
    return { token, user: toPublicUser(user) };
  }

  private async verifyChallengeToken(
    token: string,
  ): Promise<{ sub: string; type: 'mfa_challenge' }> {
    let payload: unknown;
    try {
      payload = await this.jwt.verifyAsync<Record<string, unknown>>(token);
    } catch {
      throw new UnauthorizedException(MESSAGES.auth.unauthorized);
    }
    if (!isMfaChallenge(payload)) {
      throw new UnauthorizedException(MESSAGES.auth.unauthorized);
    }
    return payload;
  }

  private async loadSecretUser(userId: string): Promise<User> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect(['user.mfaSecret', 'user.pendingMfaSecret'])
      .where('user.id = :userId', { userId })
      .getOne();
    if (!user) throw new UnauthorizedException(MESSAGES.auth.unauthorized);
    return user;
  }

  private async passwordHash(userId: string): Promise<string> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :userId', { userId })
      .getOne();
    if (!user) throw new UnauthorizedException(MESSAGES.auth.unauthorized);
    return user.password;
  }

  private verifyStoredSecret(secret: string, code: string): boolean {
    return verifyTotp(decryptMfaSecret(secret, this.encryptionKey), code);
  }
}

function isMfaChallenge(
  value: unknown,
): value is { sub: string; type: 'mfa_challenge' } {
  if (!value || typeof value !== 'object') return false;
  const payload = value as Record<string, unknown>;
  return typeof payload.sub === 'string' && payload.type === 'mfa_challenge';
}

function toPublicUser(user: User): AuthenticatedUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roles: user.roles,
  };
}
