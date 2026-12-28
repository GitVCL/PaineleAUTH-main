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
  const resultado = await ensureAdminAccount();

  const email = process.env.ADMIN_EMAIL || 'chat.vasconcelos@admin.com';
  if (resultado === 'sem-senha') {
    console.error('❌ Conta admin inexistente. Defina ADMIN_PASSWORD e rode de novo.');
    process.exitCode = 1;
  } else {
    console.log(`✅ Conta admin ${resultado}: ${email.toLowerCase()}`);
  }

  await closeDataSource();
}

seedAdmin().catch((error) => {
  console.error('❌ Erro no seed do admin:', error);
  process.exitCode = 1;
});
