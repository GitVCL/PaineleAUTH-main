/**
 * API interna de contas (server-to-server), consumida pelo backend de negócio.
 * Todas as rotas exigem `X-Internal-Api-Key`.
 *
 * O backend usa estes endpoints no lugar do antigo `prisma.user`, então o
 * formato de resposta é o mesmo "formato de conta" de antes (ver account.mapper).
 */
import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../shared/http.js';
import { AppError } from '../shared/errors/app-error.js';
import { requireInternalApiKey } from '../lib/internal-api-key.js';
import { usersRepository } from '../lib/users.repository.js';
import { applyAccountInput, toAccount } from '../lib/account.mapper.js';

/** GET /internal/users?tipo= → lista de contas. */
export const internalListUsers = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const tipo = typeof req.query.tipo === 'string' && req.query.tipo.trim() ? req.query.tipo.trim() : undefined;
  const users = await usersRepository.list(tipo ? { tipo } : {});
  res.status(200).json({ users: users.map(toAccount) });
});

/** GET /internal/users/by-email/:email → conta pelo e-mail. */
export const internalGetUserByEmail = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const user = await usersRepository.findByEmail(req.params.email);
  if (!user) throw AppError.notFound('Conta não encontrada.');
  res.status(200).json({ user: toAccount(user) });
});

/** GET /internal/users/:id → conta pelo id. */
export const internalGetUser = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const user = await usersRepository.findById(req.params.id);
  if (!user) throw AppError.notFound('Conta não encontrada.');
  res.status(200).json({ user: toAccount(user) });
});

const createSchema = z.object({
  email: z.string().email().max(160),
  nome: z.string().max(120).nullable().optional(),
  name: z.string().max(120).nullable().optional(),
  tipo: z.string().max(20).optional(),
  password: z.string().max(200).optional(),
  senha: z.string().max(200).optional(),
});

/** POST /internal/users → cria uma conta. */
export const internalCreateUser = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const dto = createSchema.parse(req.body);
  const nome = dto.nome ?? dto.name ?? null;
  const password = dto.password ?? dto.senha;
  const user = await usersRepository.createAccount({
    email: dto.email,
    name: nome,
    ...(dto.tipo !== undefined ? { tipo: dto.tipo } : {}),
    ...(password !== undefined ? { password } : {}),
  });
  res.status(201).json({ user: toAccount(user) });
});

/** PATCH /internal/users/:id → atualiza campos da conta. */
export const internalUpdateUser = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const user = await usersRepository.findById(req.params.id);
  if (!user) throw AppError.notFound('Conta não encontrada.');

  applyAccountInput(user, (req.body ?? {}) as Record<string, unknown>);
  const saved = await usersRepository.save(user);
  res.status(200).json({ user: toAccount(saved) });
});

/** DELETE /internal/users/:id → remove a conta. */
export const internalDeleteUser = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  await usersRepository.removeById(req.params.id);
  res.status(204).send();
});

const passwordSchema = z.object({
  password: z.string().min(1).max(200).optional(),
  senha: z.string().min(1).max(200).optional(),
});

/** POST /internal/users/:id/password → redefine a senha da conta. */
export const internalSetPassword = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const dto = passwordSchema.parse(req.body);
  const senha = dto.password ?? dto.senha;
  if (!senha) throw AppError.badRequest('Informe a nova senha.', 'missing_password');
  await usersRepository.setPassword(req.params.id, senha);
  res.status(200).json({ ok: true });
});

const verifySchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(1).max(200),
});

/** POST /internal/verify-credentials → valida e-mail + senha para o login. */
export const internalVerifyCredentials = asyncHandler(async (req: Request, res: Response) => {
  requireInternalApiKey(req);
  const dto = verifySchema.parse(req.body);
  const user = await usersRepository.verifyCredentials(dto.email, dto.password);
  res.status(200).json({ valid: user !== null, user: user ? toAccount(user) : null });
});
