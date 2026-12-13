import 'dotenv/config';

import { Logger } from '@nestjs/common';
import { hash } from 'bcrypt';
import { DataSource } from 'typeorm';

import { User } from '../src/modules/users/user.entity';
import { UserRole } from '../src/modules/users/user-role.enum';

const logger = new Logger('InitialArchitect');

function requiredEnvironment(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Define ${name} en el entorno.`);
  return value;
}

function validatePassword(password: string): void {
  const isStrong =
    password.length >= 12 &&
    Buffer.byteLength(password, 'utf8') <= 72 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z\d]/.test(password);
  if (!isStrong)
    throw new Error(
      'La contraseña inicial debe tener 12 caracteres, mayúscula, minúscula, número y símbolo.',
    );
}

async function createInitialArchitect(): Promise<void> {
  const email = requiredEnvironment('BOOTSTRAP_ARCHITECT_EMAIL').toLowerCase();
  const fullName = requiredEnvironment('BOOTSTRAP_ARCHITECT_NAME');
  const password = requiredEnvironment('BOOTSTRAP_ARCHITECT_PASSWORD');
  validatePassword(password);

  const dataSource = new DataSource({
    type: 'postgres',
    url: requiredEnvironment('DATABASE_URL'),
    entities: [User],
    synchronize: process.env.NODE_ENV !== 'production',
  });
  await dataSource.initialize();
  const repository = dataSource.getRepository(User);
  const existing = await repository.findOneBy({ email });
  if (existing) throw new Error('Ese correo ya tiene una cuenta.');
  await repository.save(
    repository.create({
      email,
      fullName,
      password: await hash(password, 12),
      roles: [UserRole.ARCHITECT],
    }),
  );
  await dataSource.destroy();
  logger.log('Cuenta arquitecto inicial creada.');
}

createInitialArchitect().catch((error: unknown) => {
  logger.error(
    error instanceof Error
      ? error.message
      : 'No se pudo crear la cuenta inicial.',
  );
  process.exitCode = 1;
});
