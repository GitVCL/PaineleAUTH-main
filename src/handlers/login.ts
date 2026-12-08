import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { AppError } from '../shared/errors/app-error.js';
import { usersRepository } from '../lib/users.repository.js';
import { verifyPassword } from '../lib/passwords.js';
import { issueTokens } from '../lib/tokens.js';

const loginSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(1).max(200),
});

/** POST /auth/login → { accessToken, idToken, refreshToken, expiresIn, tokenType }. */
export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const dto = loginSchema.parse(req.body);
  const user = await usersRepository.findByEmail(dto.email);

  // Resposta idêntica para e-mail inexistente e senha errada (não vaza existência).
  const senhaOk = user ? await verifyPassword(dto.password, user.passwordHash) : false;
  if (!user || !senhaOk) {
    throw AppError.unauthorized('E-mail ou senha inválidos.', 'invalid_credentials');
  }

  res.status(200).json(issueTokens(user));
});
