import type { Request, Response } from 'express';
import { asyncHandler } from '../shared/http.js';
import { requireAuth } from '../lib/auth-middleware.js';
import { usersRepository } from '../lib/users.repository.js';

/**
 * POST /auth/logout (Bearer) — invalida as sessões do usuário.
 * Equivale ao GlobalSignOut do Cognito: incrementa `token_version`, então
 * access/refresh tokens emitidos antes param de valer.
 */
export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  const { user } = await requireAuth(req);
  await usersRepository.incrementTokenVersion(user.id);
  res.status(200).json({ message: 'Sessão encerrada com sucesso.' });
});
