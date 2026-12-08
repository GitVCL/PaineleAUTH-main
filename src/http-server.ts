import cors from 'cors';
import express, { type Express } from 'express';
import { corsOrigins } from './config/env.js';
import { apiRouter } from './handlers/api.js';
import { errorMiddleware, notFoundHandler } from './shared/http.js';

/**
 * Monta o Express.
 *
 * CORS aplicado GLOBALMENTE, antes das rotas, para que nem 404 nem 500 saiam
 * sem cabeçalhos de CORS e o browser mascare o erro real (seção 1.6 item 4).
 */
export function createHttpServer(): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(
    cors({
      origin: corsOrigins.length > 0 ? corsOrigins : true,
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.use(apiRouter);

  app.use(notFoundHandler);
  app.use(errorMiddleware);

  return app;
}
