/**
 * Guard do endpoint interno `/internal/provision-user`.
 * Compara a chave recebida em `X-Internal-Api-Key` com `INTERNAL_API_KEY`
 * em tempo constante (a mesma chave é compartilhada com o backend principal).
 */
import type { Request } from 'express';
import { env } from '../config/env.js';
import { safeEqual } from './crypto.js';
import { AppError } from '../shared/errors/app-error.js';

export function requireInternalApiKey(req: Request): void {
  const header = req.header('x-internal-api-key');
  const provided = typeof header === 'string' ? header.trim() : '';
  if (!provided || !safeEqual(provided, env.INTERNAL_API_KEY)) {
    throw AppError.forbidden('X-Internal-Api-Key inválida ou ausente.', 'invalid_internal_api_key');
  }
}
