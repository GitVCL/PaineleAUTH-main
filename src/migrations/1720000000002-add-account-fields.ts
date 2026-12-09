/**
 * Adiciona à tabela `users` os campos de conta que antes viviam no banco de
 * negócio (assinatura, plano, telefone, vínculo com colaborador etc.).
 *
 * Com isso o banco de identidade passa a ser a fonte única das contas
 * (ADMIN | COLABORADOR | USUARIO), e o banco de negócio deixa de guardar
 * usuários.
 */
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAccountFields1720000000002 implements MigrationInterface {
  name = 'AddAccountFields1720000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
        ADD COLUMN "telefone" varchar(40),
        ADD COLUMN "empresa" varchar(160),
        ADD COLUMN "assinatura" varchar(40) NOT NULL DEFAULT 'eterna',
        ADD COLUMN "plano_expira_em" timestamptz,
        ADD COLUMN "assinatura_paga" boolean NOT NULL DEFAULT true,
        ADD COLUMN "status_pagamento" varchar(30) NOT NULL DEFAULT 'PAGO',
        ADD COLUMN "email_verificado" boolean NOT NULL DEFAULT false,
        ADD COLUMN "must_change_password" boolean NOT NULL DEFAULT false,
        ADD COLUMN "verification_token" varchar(255),
        ADD COLUMN "verification_token_expiry" timestamptz,
        ADD COLUMN "verification_code" varchar(20),
        ADD COLUMN "data_inicio_teste" timestamptz NOT NULL DEFAULT now(),
        ADD COLUMN "dias_test_restantes" integer NOT NULL DEFAULT 0,
        ADD COLUMN "principal_id" uuid,
        ADD COLUMN "colaborador_id" uuid,
        ADD COLUMN "proximo_vencimento" timestamptz,
        ADD COLUMN "valor_mensalidade" double precision NOT NULL DEFAULT 0,
        ADD COLUMN "valor_total" double precision NOT NULL DEFAULT 0
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
        DROP COLUMN "telefone",
        DROP COLUMN "empresa",
        DROP COLUMN "assinatura",
        DROP COLUMN "plano_expira_em",
        DROP COLUMN "assinatura_paga",
        DROP COLUMN "status_pagamento",
        DROP COLUMN "email_verificado",
        DROP COLUMN "must_change_password",
        DROP COLUMN "verification_token",
        DROP COLUMN "verification_token_expiry",
        DROP COLUMN "verification_code",
        DROP COLUMN "data_inicio_teste",
        DROP COLUMN "dias_test_restantes",
        DROP COLUMN "principal_id",
        DROP COLUMN "colaborador_id",
        DROP COLUMN "proximo_vencimento",
        DROP COLUMN "valor_mensalidade",
        DROP COLUMN "valor_total"
    `);
  }
}
