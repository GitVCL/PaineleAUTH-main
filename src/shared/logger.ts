/**
 * Logger Pino com redaction de campos sensíveis (mesmo padrão dos gateways).
 * Nunca logar tokens, header Authorization, X-Internal-Api-Key ou senhas.
 */
import { pino } from 'pino';
import { env } from '../config/env.js';

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers["x-internal-api-key"]',
      'headers.authorization',
      'headers["x-internal-api-key"]',
      'password',
      '*.password',
      'newPassword',
      '*.newPassword',
      'refreshToken',
      '*.refreshToken',
      'accessToken',
      '*.accessToken',
      'idToken',
      '*.idToken',
      'passwordHash',
      '*.passwordHash',
    ],
    censor: '[REDACTED]',
  },
});
