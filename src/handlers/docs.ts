import type { Request, Response } from 'express';
import { env } from '../config/env.js';

/** GET /docs → página HTML simples com os endpoints. */
export function docsHandler(_req: Request, res: Response): void {
  res.type('text/html').send(`<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8" /><title>auth-service — API</title></head>
  <body style="font-family: system-ui; max-width: 720px; margin: 40px auto;">
    <h1>auth-service</h1>
    <p>Microsserviço de identidade do Painelé.</p>
    <ul>
      <li><code>POST /auth/login</code></li>
      <li><code>POST /auth/refresh</code></li>
      <li><code>POST /auth/logout</code></li>
      <li><code>GET /me</code> · <code>PATCH /me</code></li>
      <li><code>POST /auth/forgot-password</code></li>
      <li><code>POST /auth/reset-password</code></li>
      <li><code>POST /internal/provision-user</code></li>
      <li><code>GET /health</code></li>
    </ul>
    <p><a href="/docs/openapi.json">openapi.json</a></p>
  </body>
</html>`);
}

/** GET /docs/openapi.json → OpenAPI 3.0 mínimo. */
export function openApiHandler(_req: Request, res: Response): void {
  res.json({
    openapi: '3.0.3',
    info: { title: 'auth-service', version: '1.0.0', description: 'Identidade do Painelé (JWT próprio).' },
    servers: [{ url: env.PUBLIC_BASE_URL }],
    paths: {
      '/auth/login': { post: { summary: 'Login', tags: ['auth'] } },
      '/auth/refresh': { post: { summary: 'Renova tokens', tags: ['auth'] } },
      '/auth/logout': { post: { summary: 'Encerra sessões', tags: ['auth'], security: [{ bearerAuth: [] }] } },
      '/auth/forgot-password': { post: { summary: 'Solicita redefinição', tags: ['auth'] } },
      '/auth/reset-password': { post: { summary: 'Redefine a senha', tags: ['auth'] } },
      '/me': {
        get: { summary: 'Perfil', tags: ['me'], security: [{ bearerAuth: [] }] },
        patch: { summary: 'Atualiza o perfil', tags: ['me'], security: [{ bearerAuth: [] }] },
      },
      '/internal/provision-user': { post: { summary: 'Provisiona usuário', tags: ['internal'], security: [{ internalApiKey: [] }] } },
      '/health': { get: { summary: 'Health', tags: ['ops'] } },
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        internalApiKey: { type: 'apiKey', in: 'header', name: 'X-Internal-Api-Key' },
      },
    },
  });
}
