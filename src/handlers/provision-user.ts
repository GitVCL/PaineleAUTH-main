import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { requireInternalApiKey } from '../lib/internal-api-key.js';
import { usersRepository } from '../lib/users.repository.js';

const provisionSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(200),
  name: z.string().min(1).max(120).optional(),
});

/**
 * POST /internal/provision-user (X-Internal-Api-Key).
 * NÃO existe auto-cadastro: usuários são criados apenas aqui, pelo backend
 * administrativo. Idempotente — se o usuário já existe, atualiza a senha.
 */
export const provisionUserHandler = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const dto = provisionSchema.parse(req.body);

  const { user, created } = await usersRepository.provision({
    email: dto.email,
    password: dto.password,
    ...(dto.name !== undefined ? { name: dto.name } : {}),
  });

  res.status(created ? 201 : 200).json({
    message: created ? 'Usuário provisionado com sucesso.' : 'Usuário já existia; credencial atualizada.',
    userId: user.id,
  });
});
