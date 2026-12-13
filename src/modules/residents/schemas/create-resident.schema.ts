import { z } from 'zod';

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;
const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

export const createResidentSchema = z.object({
  fullName: z.string().trim().min(1, 'Ingresa el nombre completo'),
  email: z.string().trim().toLowerCase().pipe(z.email('Ingresa un correo válido')),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`)
    .max(PASSWORD_MAX_LENGTH, `Máximo ${PASSWORD_MAX_LENGTH} caracteres`)
    .regex(PASSWORD_PATTERN, 'Usa mayúscula, minúscula, un número y un símbolo'),
});

export type CreateResidentForm = z.input<typeof createResidentSchema>;
export type CreateResidentPayload = z.output<typeof createResidentSchema>;
