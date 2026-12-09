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
