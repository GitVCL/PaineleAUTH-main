/**
 * users — perfil local do usuário (padrão da seção 1.3 do TUTORIAL).
 *
 * Divergência assumida: o TUTORIAL usa AWS Cognito e guarda só `cognito_sub`.
 * Aqui a identidade é LOCAL, então a tabela guarda `password_hash` (bcrypt).
 * O `id` (uuid) É o "subject" dos tokens — nunca usamos um sub externo como PK.
 *
 * A senha NUNCA é retornada pela API e nunca é logada.
 */
import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index('uq_users_email', { unique: true })
  @Column({ name: 'email', type: 'varchar', length: 160 })
  email!: string;

  @Column({ name: 'name', type: 'varchar', length: 120, nullable: true })
  name!: string | null;

  // Papel do usuário no sistema: ADMIN | COLABORADOR | USUARIO.
  @Column({ name: 'tipo', type: 'varchar', length: 20, default: 'USUARIO' })
  tipo!: string;

  // Campos de conta/assinatura que antes viviam no banco de negócio e agora
  // ficam no banco de identidade (fonte única das contas).
  @Column({ name: 'telefone', type: 'varchar', length: 40, nullable: true })
  telefone!: string | null;

  @Column({ name: 'empresa', type: 'varchar', length: 160, nullable: true })
  empresa!: string | null;

  @Column({ name: 'assinatura', type: 'varchar', length: 40, default: 'eterna' })
  assinatura!: string;

  @Column({ name: 'plano_expira_em', type: 'timestamptz', nullable: true })
  planoExpiraEm!: Date | null;

  @Column({ name: 'assinatura_paga', type: 'boolean', default: true })
  assinaturaPaga!: boolean;

  @Column({ name: 'status_pagamento', type: 'varchar', length: 30, default: 'PAGO' })
  statusPagamento!: string;

  @Column({ name: 'email_verificado', type: 'boolean', default: false })
  emailVerificado!: boolean;

  @Column({ name: 'must_change_password', type: 'boolean', default: false })
  mustChangePassword!: boolean;

  @Column({ name: 'verification_token', type: 'varchar', length: 255, nullable: true })
  verificationToken!: string | null;

  @Column({ name: 'verification_token_expiry', type: 'timestamptz', nullable: true })
  verificationTokenExpiry!: Date | null;

  @Column({ name: 'verification_code', type: 'varchar', length: 20, nullable: true })
  verificationCode!: string | null;

  @Column({ name: 'data_inicio_teste', type: 'timestamptz', default: () => 'now()' })
  dataInicioTeste!: Date;

  @Column({ name: 'dias_test_restantes', type: 'integer', default: 0 })
  diasTestRestantes!: number;

  @Column({ name: 'principal_id', type: 'uuid', nullable: true })
  principalId!: string | null;

  @Column({ name: 'colaborador_id', type: 'uuid', nullable: true })
  colaboradorId!: string | null;

  @Column({ name: 'proximo_vencimento', type: 'timestamptz', nullable: true })
  proximoVencimento!: Date | null;

  @Column({ name: 'valor_mensalidade', type: 'double precision', default: 0 })
  valorMensalidade!: number;

  @Column({ name: 'valor_total', type: 'double precision', default: 0 })
  valorTotal!: number;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash!: string;

  @Column({ name: 'avatar_url', type: 'varchar', length: 500, nullable: true })
  avatarUrl!: string | null;

  // Incrementado no logout (invalida access/refresh tokens emitidos antes).
  @Column({ name: 'token_version', type: 'integer', default: 0 })
  tokenVersion!: number;

  // Redefinição de senha: hash do código + expiração.
  @Column({ name: 'reset_code_hash', type: 'varchar', length: 255, nullable: true })
  resetCodeHash!: string | null;

  @Column({ name: 'reset_code_expires_at', type: 'timestamptz', nullable: true })
  resetCodeExpiresAt!: Date | null;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'now()' })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamptz', default: () => 'now()' })
  updatedAt!: Date;
}
