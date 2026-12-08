/**
 * Migration inicial do auth-service (synchronize: false — regra 9 do TUTORIAL).
 *
 * Cria a tabela `users` (perfil local + credencial bcrypt) com índice único em
 * `email`. A extensão pgcrypto é necessária para gen_random_uuid().
 */
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1720000000000 implements MigrationInterface {
  name = 'InitialSchema1720000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(160) NOT NULL,
        "name" varchar(120),
        "password_hash" varchar(255) NOT NULL,
        "avatar_url" varchar(500),
        "token_version" integer NOT NULL DEFAULT 0,
        "reset_code_hash" varchar(255),
        "reset_code_expires_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_users" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_users_email" ON "users" ("email")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
