/**
 * Acesso a dados de `users` (padrão Repository). Toda leitura/escrita passa
 * por aqui; a senha nunca sai desta camada em texto (só `passwordHash`).
 */
import { getDataSource } from '../config/data-source.js';
import { User } from '../entities/user.entity.js';
import { hashPassword, verifyPassword } from './passwords.js';
import { randomNumericCode } from './crypto.js';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function repo() {
  return getDataSource().getRepository(User);
}

async function findByEmail(email: string): Promise<User | null> {
  return repo().findOne({ where: { email: normalizeEmail(email) } });
}

async function findById(id: string): Promise<User | null> {
  return repo().findOne({ where: { id } });
}

/**
 * Find-or-create (padrão da seção 1.5 do TUTORIAL): garante que todo portador
 * de um token válido tenha um perfil local. Um usuário criado assim recebe uma
 * senha aleatória inutilizável (só o provisionamento define uma senha real).
 */
async function findOrCreateBySub({ sub, email, name }: { sub: string; email: string; name: string | null }): Promise<User> {
  const existing = await findById(sub);
  if (existing) return existing;

  const passwordHash = await hashPassword(randomNumericCode(32));
  const created = repo().create({
    id: sub,
    email: normalizeEmail(email || `${sub}@no-email.local`),
    name: name ?? null,
    passwordHash,
    avatarUrl: null,
    tokenVersion: 0,
    resetCodeHash: null,
    resetCodeExpiresAt: null,
  });
  return repo().save(created);
}

/** Provisionamento idempotente (regra 6 do TUTORIAL). */
async function provision({ email, password, name }: { email: string; password: string; name?: string | null }): Promise<{ user: User; created: boolean }> {
  const normalized = normalizeEmail(email);
  const existing = await repo().findOne({ where: { email: normalized } });
  const passwordHash = await hashPassword(password);

  if (existing) {
    existing.passwordHash = passwordHash;
    if (name !== undefined) existing.name = name;
    existing.updatedAt = new Date();
    const saved = await repo().save(existing);
    return { user: saved, created: false };
  }

  const created = repo().create({
    email: normalized,
    name: name ?? null,
    passwordHash,
    avatarUrl: null,
    tokenVersion: 0,
    resetCodeHash: null,
    resetCodeExpiresAt: null,
  });
  const saved = await repo().save(created);
  return { user: saved, created: true };
}

async function updateProfile(id: string, data: { name?: string | null }): Promise<User> {
  const user = await findById(id);
  if (!user) throw new Error('Usuário não encontrado.');
  if (data.name !== undefined) user.name = data.name;
  user.updatedAt = new Date();
  return repo().save(user);
}

async function save(user: User): Promise<User> {
  return repo().save(user);
}

/** Lista contas, opcionalmente filtrando por tipo (ADMIN | COLABORADOR | USUARIO). */
async function list(filter: { tipo?: string } = {}): Promise<User[]> {
  return repo().find({
    where: filter.tipo ? { tipo: filter.tipo } : {},
    order: { createdAt: 'DESC' },
  });
}

/** Cria uma conta. Sem senha informada, gera uma aleatória inutilizável. */
async function createAccount(data: { email: string; name?: string | null; tipo?: string; password?: string }): Promise<User> {
  const senha = data.password && data.password.length > 0 ? data.password : randomNumericCode(32);
  const passwordHash = await hashPassword(senha);
  const created = repo().create({
    email: normalizeEmail(data.email),
    name: data.name ?? null,
    tipo: data.tipo ?? 'USUARIO',
    passwordHash,
    avatarUrl: null,
    tokenVersion: 0,
    resetCodeHash: null,
    resetCodeExpiresAt: null,
  });
  return repo().save(created);
}

async function removeById(id: string): Promise<void> {
  await repo().delete({ id });
}

async function setPassword(id: string, password: string): Promise<void> {
  const user = await findById(id);
  if (!user) throw new Error('Usuário não encontrado.');
  user.passwordHash = await hashPassword(password);
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  user.updatedAt = new Date();
  await repo().save(user);
}

/** Valida e-mail + senha. Retorna a conta ou null (não vaza qual falhou). */
async function verifyCredentials(email: string, password: string): Promise<User | null> {
  const user = await findByEmail(email);
  if (!user) return null;
  const ok = await verifyPassword(password, user.passwordHash);
  return ok ? user : null;
}

/** Define/atualiza o código de redefinição (armazenado como hash). */
async function setResetCode(id: string, code: string, ttlMinutes = 15): Promise<void> {
  const resetCodeHash = await hashPassword(code);
  const expires = new Date(Date.now() + ttlMinutes * 60 * 1000);
  await repo().update({ id }, { resetCodeHash, resetCodeExpiresAt: expires, updatedAt: new Date() });
}

/** Consome o código de redefinição (valida hash + expiração) e troca a senha. */
async function resetPassword(user: User, code: string, newPassword: string): Promise<boolean> {
  if (!user.resetCodeHash || !user.resetCodeExpiresAt) return false;
  if (user.resetCodeExpiresAt.getTime() <= Date.now()) return false;

  const ok = await verifyPassword(code, user.resetCodeHash);
  if (!ok) return false;

  user.passwordHash = await hashPassword(newPassword);
  user.resetCodeHash = null;
  user.resetCodeExpiresAt = null;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1; // invalida sessões antigas
  user.updatedAt = new Date();
  await repo().save(user);
  return true;
}

/** Incrementa a versão do token (logout → invalida access/refresh emitidos). */
async function incrementTokenVersion(id: string): Promise<void> {
  await repo().increment({ id }, 'tokenVersion', 1);
  await repo().update({ id }, { updatedAt: new Date() });
}

export const usersRepository = {
  normalizeEmail,
  findByEmail,
  findById,
  findOrCreateBySub,
  provision,
  updateProfile,
  save,
  list,
  createAccount,
  removeById,
  setPassword,
  verifyCredentials,
  setResetCode,
  resetPassword,
  incrementTokenVersion,
};
