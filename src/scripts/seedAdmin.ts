/**
 * Cria/atualiza a conta administradora no banco do auth-service.
 *
 * Uso: npm run seed
 *
 * Reaproveita ensureAdminAccount (mesma lógica usada no boot da API). O banco é
 * inicializado com `migrationsRun: true`, então as migrations pendentes são
 * aplicadas antes de gravar — funciona em um banco novo sem passo extra.
 */
import 'dotenv/config';
import { closeDataSource, initializeDataSource } from '../config/data-source.js';
import { ensureAdminAccount } from '../lib/ensure-admin.js';

async function seedAdmin(): Promise<void> {
  await initializeDataSource();
  await ensureAdminAccount();

  const email = process.env.ADMIN_EMAIL || 'chat.vasconcelos@admin.com';
  console.log(`✅ Conta admin garantida: ${email.toLowerCase()}`);

  await closeDataSource();
}

seedAdmin().catch((error) => {
  console.error('❌ Erro no seed do admin:', error);
  process.exitCode = 1;
});
