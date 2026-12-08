/**
 * Utilitários de segurança do auth-service.
 *  - Comparações de segredo SEMPRE em tempo constante.
 *  - Geração de códigos numéricos para redefinição de senha.
 */
import crypto from 'node:crypto';

/** Comparação de strings em tempo constante. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Código numérico de N dígitos (default 6), sem viés perceptível. */
export function randomNumericCode(digits = 6): string {
  const max = 10 ** digits;
  const value = crypto.randomInt(0, max);
  return value.toString().padStart(digits, '0');
}
