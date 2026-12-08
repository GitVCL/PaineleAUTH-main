/**
 * Middleware/guard de autenticação (`requireAuth`).
 *
 * Padrão da seção 1.5 do TUTORIAL:
 *  1. Extrai `Authorization: Bearer <token>`.
 *  2. Valida o JWT (aqui: JWT_SECRET; no TUTORIAL: aws-jwt-verify).
 *  3. Busca o usuário local pelo `sub`.
 *  4. Find-or-create (garante perfil local mesmo para tokens recém-emitidos).
 *  5. Retorna `{ user, sub }`.
 */
import type { Request } from 'express';
import type { User } from '../entities/user.entity.js';
import { verifyAccessToken } from './tokens.js';
import { usersRepository } from './users.repository.js';
import { AppError } from '../shared/errors/app-error.js';

export interface AuthContext {
  user: User;
  sub: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      authContext?: AuthContext;
    }
  }
}

/** Lê e valida o portador. Lança AppError.unauthorized quando inválido. */
export async function requireAuth(req: Request): Promise<AuthContext> {
  const header = req.header('authorization');
  const token = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    throw AppError.unauthorized('Header Authorization ausente ou malformado.', 'missing_bearer_token');
  }

  const claims = verifyAccessToken(token);
  const user = await usersRepository.findOrCreateBySub({
    sub: claims.sub,
    email: claims.email,
    name: null,
  });

  // `ver` diferente => token emitido antes de um logout.
  if ((user.tokenVersion ?? 0) !== (claims.ver ?? 0)) {
    throw AppError.unauthorized('Sessão encerrada. Faça login novamente.', 'session_revoked');
  }

  const context: AuthContext = { user, sub: claims.sub };
  req.authContext = context;
  return context;
}
