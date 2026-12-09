/**
 * Adiciona a coluna `tipo` à tabela `users`.
 *
 * O serviço de auth passa a guardar o papel do usuário (ADMIN | COLABORADOR |
 * USUARIO), separando a identidade das contas do banco de negócio.
 */
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTipoUsers1720000000001 implements MigrationInterface {
  name = 'AddTipoUsers1720000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "tipo" varchar(20) NOT NULL DEFAULT 'USUARIO'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "tipo"`);
  }
}
