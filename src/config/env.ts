/**
 * Validação de variáveis de ambiente com Zod (padrão dos gateways).
 *
 * Obrigatórias para boot: DB_* , JWT_SECRET e INTERNAL_API_KEY.
 * (Divergência do TUTORIAL: aqui não há Cognito nem AWS — a identidade é
 * local, com senha em bcrypt e tokens JWT assinados por JWT_SECRET.)
 */
import 'dotenv/config';
import { z } from 'zod';

// PaaS como o Railway expõem o Postgres como uma única DATABASE_URL.
// Quando as variáveis discretas DB_* não vierem preenchidas, derivamos delas
// os valores a partir da DATABASE_URL — mantendo o suporte ao formato original
// dos gateways (DB_* explícitas continuam tendo prioridade).
function aplicarDatabaseUrl(): void {
  const url = process.env.DATABASE_URL;
  if (!url) return;
  if (process.env.DB_HOST || process.env.DB_NAME || process.env.DB_USER || process.env.DB_PASSWORD) {
    return;
  }
  try {
    const u = new URL(url);
    process.env.DB_HOST = u.hostname;
    process.env.DB_PORT = u.port || '5432';
    process.env.DB_NAME = u.pathname.replace(/^\//, '');
    process.env.DB_USER = decodeURIComponent(u.username);
    process.env.DB_PASSWORD = decodeURIComponent(u.password);
    if (process.env.DB_SSL == null) {
      // SSL só quando a própria URL exigir. A URL pública do Railway costuma
      // trazer sslmode=require; a interna (postgres.railway.internal) não usa SSL.
      const sslmode = u.searchParams.get('sslmode');
      process.env.DB_SSL =
        sslmode === 'require' || sslmode === 'verify-ca' || sslmode === 'verify-full'
          ? 'true'
          : 'false';
    }
  } catch {
    // URL inválida: segue o fluxo normal — a validação do Zod apontará o erro.
  }
}

aplicarDatabaseUrl();

const booleanish = z.enum(['true', 'false', '1', '0']);

const RawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  STAGE: z.string().min(1).default('local'),
  LOG_LEVEL: z.string().min(1).default('info'),
  PORT: z.coerce.number().int().positive().default(3002),
  PUBLIC_BASE_URL: z.string().url().default('http://localhost:3002'),

  // Banco de dados (obrigatórias)
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_SSL: booleanish.default('false'),
  DB_SCHEMA: z.string().min(1).default('public'),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),

  // Segurança (obrigatórias)
  JWT_SECRET: z.string().min(16),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2_592_000),
  INTERNAL_API_KEY: z.string().min(1),

  // CORS
  CORS_ORIGINS: z.string().default(''),
});

const parsed = RawEnvSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(raiz)'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Configuração de ambiente inválida:\n${issues}`);
}

export const env = parsed.data;

export type Env = typeof env;

export const dbSslEnabled = env.DB_SSL === 'true' || env.DB_SSL === '1';

/** Origens permitidas no CORS (vazio = qualquer origem). */
export const corsOrigins = env.CORS_ORIGINS.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
