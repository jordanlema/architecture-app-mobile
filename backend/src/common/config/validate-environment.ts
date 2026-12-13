const JWT_SECRET_MIN_LENGTH = 32;

export function validateEnvironment(
  values: Record<string, unknown>,
): Record<string, unknown> {
  const secret = values.JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < JWT_SECRET_MIN_LENGTH) {
    throw new Error(
      `JWT_SECRET debe tener al menos ${JWT_SECRET_MIN_LENGTH} caracteres.`,
    );
  }

  const databaseUrl = values.DATABASE_URL;
  const isPostgresUrl =
    typeof databaseUrl === 'string' &&
    (databaseUrl.startsWith('postgres://') ||
      databaseUrl.startsWith('postgresql://'));
  if (!isPostgresUrl)
    throw new Error('DATABASE_URL debe ser una URL de PostgreSQL.');
  const mfaKey = values.MFA_ENCRYPTION_KEY;
  if (
    typeof mfaKey !== 'string' ||
    Buffer.from(mfaKey, 'base64').length !== 32
  ) {
    throw new Error(
      'MFA_ENCRYPTION_KEY debe ser una clave Base64 de 32 bytes.',
    );
  }
  return values;
}
