import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { requireAuth } from '../lib/auth-middleware.js';
import { usersRepository } from '../lib/users.repository.js';
import type { User } from '../entities/user.entity.js';

function toPublicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  };
}

/** GET /me (Bearer) → perfil do usuário autenticado. */
export const meGetHandler = asyncHandler(async (req: Request, res: Response) => {
  const { user } = await requireAuth(req);
  res.status(200).json(toPublicUser(user));
});

const updateMeSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  // `avatarContentType` é aceito por compatibilidade, mas o upload pré-assinado
  // (S3) não é oferecido neste serviço standalone — ver PATCH /me.
  avatarContentType: z.string().max(120).optional(),
});

/**
 * PATCH /me (Bearer) → atualiza o perfil.
 * Divergência: sem bucket S3 configurado, não retornamos `uploadUrl`.
 */
export const mePatchHandler = asyncHandler(async (req: Request, res: Response) => {
  const { user } = await requireAuth(req);
  const dto = updateMeSchema.parse(req.body);

  const updated = dto.name !== undefined
    ? await usersRepository.updateProfile(user.id, { name: dto.name })
    : user;

  res.status(200).json({ user: toPublicUser(updated) });
});
