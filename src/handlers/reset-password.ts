import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { AppError } from '../shared/errors/app-error.js';
import { usersRepository } from '../lib/users.repository.js';

const resetSchema = z.object({
  email: z.string().email().max(160),
  code: z.string().min(4).max(12),
  newPassword: z.string().min(8).max(200),
});

/** POST /auth/reset-password → { message }. Valida o código e troca a senha. */
export const resetPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const dto = resetSchema.parse(req.body);

  const user = await usersRepository.findByEmail(dto.email);
  if (!user) {
    throw AppError.badRequest('Código inválido ou expirado.', 'invalid_reset_code');
  }

  const ok = await usersRepository.resetPassword(user, dto.code, dto.newPassword);
  if (!ok) {
    throw AppError.badRequest('Código inválido ou expirado.', 'invalid_reset_code');
  }

  res.status(200).json({ message: 'Senha redefinida com sucesso. Faça login novamente.' });
});
