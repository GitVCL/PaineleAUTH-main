import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { env } from '../config/env.js';
import { logger } from '../shared/logger.js';
import { usersRepository } from '../lib/users.repository.js';
import { randomNumericCode } from '../lib/crypto.js';

const forgotSchema = z.object({
  email: z.string().email().max(160),
});

/**
 * POST /auth/forgot-password → { message }.
 * Resposta SEMPRE genérica (não revela se o e-mail existe).
 *
 * Divergência: este serviço standalone não tem provedor de e-mail; o código é
 * gerado e, em desenvolvimento, registrado no log para testes. Em produção,
 * plugue aqui o envio (SMTP/Resend) do backend principal.
 */
export const forgotPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const dto = forgotSchema.parse(req.body);
  const user = await usersRepository.findByEmail(dto.email);

  if (user) {
    const code = randomNumericCode(6);
    await usersRepository.setResetCode(user.id, code);
    if (env.NODE_ENV !== 'production') {
      logger.info({ email: user.email, code }, 'código de redefinição de senha (ambiente de desenvolvimento)');
    }
  }

  res.status(200).json({ message: 'Se o e-mail estiver cadastrado, enviaremos as instruções de redefinição.' });
});
