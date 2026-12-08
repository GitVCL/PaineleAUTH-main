import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { AppError } from '../shared/errors/app-error.js';
import { usersRepository } from '../lib/users.repository.js';
import { issueTokens, verifyRefreshToken } from '../lib/tokens.js';

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

/** POST /auth/refresh → mesmos 3 tokens renovados. */
export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const dto = refreshSchema.parse(req.body);
  const claims = verifyRefreshToken(dto.refreshToken);

  const user = await usersRepository.findById(claims.sub);
  if (!user || (user.tokenVersion ?? 0) !== (claims.ver ?? 0)) {
    throw AppError.unauthorized('Refresh token inválido ou revogado.', 'invalid_refresh_token');
  }

  res.status(200).json(issueTokens(user));
});
