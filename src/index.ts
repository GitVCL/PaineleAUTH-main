import 'reflect-metadata';
import { closeDataSource, initializeDataSource } from './config/data-source.js';
import { env } from './config/env.js';
import { createHttpServer } from './http-server.js';
import { ensureAdminAccount } from './lib/ensure-admin.js';
import { logger } from './shared/logger.js';

/** Entrypoint da API: boot do DB + Express + graceful shutdown. */
async function main(): Promise<void> {
  await initializeDataSource();

  // Garante a conta admin no boot (deploy da Railway em banco novo). Pode ser
  // desativado com SEED_ADMIN=false. Uma falha aqui não derruba o serviço.
  if (process.env.SEED_ADMIN !== 'false') {
    try {
      const resultado = await ensureAdminAccount();
      if (resultado === 'sem-senha') {
        logger.warn('conta admin inexistente: defina ADMIN_PASSWORD para criá-la');
      } else {
        logger.info({ resultado }, 'conta admin verificada');
      }
    } catch (error) {
      logger.error({ err: error }, 'falha ao garantir a conta admin');
    }
  }

  const app = createHttpServer();
  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, stage: env.STAGE ?? env.NODE_ENV }, 'auth-service ouvindo');
  });

  const shutdown = (signal: string): void => {
    logger.info({ signal }, 'encerrando...');
    server.close(() => {
      void closeDataSource()
        .catch((error) => logger.error({ err: error }, 'falha ao fechar o DataSource'))
        .finally(() => process.exit(0));
    });
    // Failsafe: não pendurar o processo por mais de 10s.
    setTimeout(() => process.exit(0), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((error) => {
  logger.error({ err: error }, 'falha fatal no boot da API');
  process.exit(1);
});
