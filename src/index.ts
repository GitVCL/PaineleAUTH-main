import 'reflect-metadata';
import { closeDataSource, initializeDataSource } from './config/data-source.js';
import { env } from './config/env.js';
import { createHttpServer } from './http-server.js';
import { logger } from './shared/logger.js';

/** Entrypoint da API: boot do DB + Express + graceful shutdown. */
async function main(): Promise<void> {
  await initializeDataSource();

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
