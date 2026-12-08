/**
 * Hashing de senha com bcrypt (a senha vive SÓ aqui, nunca em texto).
 * Regra de ouro 1 do TUTORIAL: nunca guardar a senha em claro.
 */
import bcrypt from 'bcryptjs';

const ROUNDS = 10;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
