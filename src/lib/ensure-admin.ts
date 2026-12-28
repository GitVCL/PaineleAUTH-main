/**
 * Garante a existência da conta administradora no banco do auth-service.
 *
 * É usada no boot da API (deploy da Railway) e pelo script `npm run seed`.
 *
 * - Conta existente: mantém a senha. Assim a troca feita pelo painel não é
 *   desfeita no próximo boot.
 * - Conta inexistente: só é criada se ADMIN_PASSWORD estiver definida. Não há
 *   senha padrão no código.
 * - Perdeu a senha: definir ADMIN_PASSWORD e ADMIN_RESET_PASSWORD=true, subir o
 *   serviço uma vez e remover as duas variáveis.
 *
 * A senha NUNCA é logada.
 */
import { getDataSource } from '../config/data-source.js';
import { User } from '../entities/user.entity.js';
import { hashPassword } from './passwords.js';
import { normalizeEmail } from './users.repository.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'chat.vasconcelos@admin.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_RESET_PASSWORD = process.env.ADMIN_RESET_PASSWORD === 'true';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Andre Vasconcelos';
const ADMIN_TIPO = process.env.ADMIN_TIPO || 'ADMIN';

export type EnsureAdminResult = 'criada' | 'mantida' | 'senha-redefinida' | 'sem-senha';

export async function ensureAdminAccount(): Promise<EnsureAdminResult> {
  const repo = getDataSource().getRepository(User);
  const email = normalizeEmail(ADMIN_EMAIL);
  const existente = await repo.findOne({ where: { email } });

  if (existente) {
    const redefinir = ADMIN_RESET_PASSWORD && ADMIN_PASSWORD !== '';
    existente.name = ADMIN_NAME;
    existente.tipo = ADMIN_TIPO;
    if (redefinir) {
      existente.passwordHash = await hashPassword(ADMIN_PASSWORD);
      // Derruba as sessões abertas com a senha antiga.
      existente.tokenVersion += 1;
    }
    existente.updatedAt = new Date();
    await repo.save(existente);
    return redefinir ? 'senha-redefinida' : 'mantida';
  }

  if (!ADMIN_PASSWORD) return 'sem-senha';

  const criado = repo.create({
    email,
    name: ADMIN_NAME,
    tipo: ADMIN_TIPO,
    passwordHash: await hashPassword(ADMIN_PASSWORD),
    avatarUrl: null,
    tokenVersion: 0,
    resetCodeHash: null,
    resetCodeExpiresAt: null,
  });
  await repo.save(criado);
  return 'criada';
}
