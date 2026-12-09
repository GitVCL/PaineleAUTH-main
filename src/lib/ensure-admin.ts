/**
 * Garante a existência da conta administradora no banco do auth-service.
 *
 * Idempotente: cria se não existir; se já existir, atualiza nome, senha e tipo.
 * É usada no boot da API (deploy da Railway) e pelo script `npm run seed`.
 *
 * A senha NUNCA é logada.
 */
import { getDataSource } from '../config/data-source.js';
import { User } from '../entities/user.entity.js';
import { hashPassword } from './passwords.js';
import { normalizeEmail } from './users.repository.js';

// Valores padrão para o ambiente de teste. Podem ser sobrescritos por env vars,
// útil para reaproveitar o serviço em outro ambiente sem editar o código.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'chat.vasconcelos@admin.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '232311Andre';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Andre Vasconcelos';
const ADMIN_TIPO = process.env.ADMIN_TIPO || 'ADMIN';

export async function ensureAdminAccount(): Promise<void> {
  const repo = getDataSource().getRepository(User);
  const email = normalizeEmail(ADMIN_EMAIL);
  const passwordHash = await hashPassword(ADMIN_PASSWORD);

  const existente = await repo.findOne({ where: { email } });

  if (existente) {
    existente.name = ADMIN_NAME;
    existente.passwordHash = passwordHash;
    existente.tipo = ADMIN_TIPO;
    existente.updatedAt = new Date();
    await repo.save(existente);
    return;
  }

  const criado = repo.create({
    email,
    name: ADMIN_NAME,
    tipo: ADMIN_TIPO,
    passwordHash,
    avatarUrl: null,
    tokenVersion: 0,
    resetCodeHash: null,
    resetCodeExpiresAt: null,
  });
  await repo.save(criado);
}
