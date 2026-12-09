/**
 * DataSource TypeORM (singleton cacheado) — mesmo padrão dos gateways.
 * Sempre `synchronize: false`; o schema é aplicado por migrations versionadas.
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { dbSslEnabled, env } from './env.js';
import { User } from '../entities/user.entity.js';
import { InitialSchema1720000000000 } from '../migrations/1720000000000-initial-schema.js';
import { AddTipoUsers1720000000001 } from '../migrations/1720000000001-add-tipo-users.js';
import { AddAccountFields1720000000002 } from '../migrations/1720000000002-add-account-fields.js';

let dataSource: DataSource | undefined;

export function getDataSource(): DataSource {
  if (dataSource) return dataSource;
  dataSource = new DataSource({
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    schema: env.DB_SCHEMA,
    ssl: dbSslEnabled ? { rejectUnauthorized: false } : false,
    synchronize: false,
    // Aplica as migrations pendentes no boot (initialize()). Em um banco novo
    // isso cria o schema; em deploys seguintes é idempotente.
    migrationsRun: true,
    logging: false,
    entities: [User],
    migrations: [InitialSchema1720000000000, AddTipoUsers1720000000001, AddAccountFields1720000000002],
    extra: { max: env.DB_POOL_MAX },
  });
  return dataSource;
}

/** Inicializa o DataSource (idempotente). */
export async function initializeDataSource(): Promise<DataSource> {
  const ds = getDataSource();
  if (!ds.isInitialized) {
    await ds.initialize();
  }
  return ds;
}

/** Encerra o DataSource (graceful shutdown). */
export async function closeDataSource(): Promise<void> {
  if (dataSource?.isInitialized) {
    await dataSource.destroy();
  }
  dataSource = undefined;
}
