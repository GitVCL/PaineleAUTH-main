/**
 * Tradução entre a entidade `User` do auth-service e o "formato de conta" que o
 * backend de negócio consome.
 *
 * O backend fala os nomes que ele já usava (`nome`, `senha`, `criadoEm`, ...);
 * aqui convertemos de/para as colunas do auth-service. Assim o backend troca
 * apenas a origem dos dados, sem renomear campos.
 */
import type { User } from '../entities/user.entity.js';

/** Converte a entidade para o formato consumido pelo backend. */
export function toAccount(user: User) {
  return {
    id: user.id,
    nome: user.name ?? '',
    email: user.email,
    senha: user.passwordHash,
    tipo: user.tipo,
    telefone: user.telefone ?? null,
    empresa: user.empresa ?? null,
    assinatura: user.assinatura,
    planoExpiraEm: user.planoExpiraEm ?? null,
    assinaturaPaga: user.assinaturaPaga,
    statusPagamento: user.statusPagamento,
    emailVerificado: user.emailVerificado,
    mustChangePassword: user.mustChangePassword,
    verificationToken: user.verificationToken ?? null,
    verificationTokenExpiry: user.verificationTokenExpiry ?? null,
    verificationCode: user.verificationCode ?? null,
    dataInicioTeste: user.dataInicioTeste,
    diasTestRestantes: user.diasTestRestantes,
    principalId: user.principalId ?? null,
    colaboradorId: user.colaboradorId ?? null,
    proximoVencimento: user.proximoVencimento ?? null,
    valorMensalidade: user.valorMensalidade,
    valorTotal: user.valorTotal,
    resetToken: user.resetCodeHash ?? null,
    resetTokenExpiry: user.resetCodeExpiresAt ?? null,
    criadoEm: user.createdAt,
    atualizadoEm: user.updatedAt,
  };
}

function toDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Aplica um patch (formato do backend) sobre a entidade. */
export function applyAccountInput(user: User, body: Record<string, unknown>): User {
  if (body.nome !== undefined) user.name = body.nome === null ? null : String(body.nome);
  if (body.email !== undefined) user.email = String(body.email).trim().toLowerCase();
  if (body.tipo !== undefined) user.tipo = String(body.tipo);
  if (body.telefone !== undefined) user.telefone = body.telefone === null ? null : String(body.telefone);
  if (body.empresa !== undefined) user.empresa = body.empresa === null ? null : String(body.empresa);
  if (body.assinatura !== undefined) user.assinatura = String(body.assinatura);
  if (body.planoExpiraEm !== undefined) user.planoExpiraEm = toDate(body.planoExpiraEm);
  if (body.assinaturaPaga !== undefined) user.assinaturaPaga = Boolean(body.assinaturaPaga);
  if (body.statusPagamento !== undefined) user.statusPagamento = String(body.statusPagamento);
  if (body.emailVerificado !== undefined) user.emailVerificado = Boolean(body.emailVerificado);
  if (body.mustChangePassword !== undefined) user.mustChangePassword = Boolean(body.mustChangePassword);
  if (body.verificationToken !== undefined) user.verificationToken = body.verificationToken === null ? null : String(body.verificationToken);
  if (body.verificationTokenExpiry !== undefined) user.verificationTokenExpiry = toDate(body.verificationTokenExpiry);
  if (body.verificationCode !== undefined) user.verificationCode = body.verificationCode === null ? null : String(body.verificationCode);
  if (body.dataInicioTeste !== undefined) { const v = toDate(body.dataInicioTeste); if (v) user.dataInicioTeste = v; }
  if (body.diasTestRestantes !== undefined) user.diasTestRestantes = Number(body.diasTestRestantes);
  if (body.principalId !== undefined) user.principalId = body.principalId === null ? null : String(body.principalId);
  if (body.colaboradorId !== undefined) user.colaboradorId = body.colaboradorId === null ? null : String(body.colaboradorId);
  if (body.proximoVencimento !== undefined) user.proximoVencimento = toDate(body.proximoVencimento);
  if (body.valorMensalidade !== undefined) user.valorMensalidade = Number(body.valorMensalidade);
  if (body.valorTotal !== undefined) user.valorTotal = Number(body.valorTotal);
  if (body.resetToken !== undefined) user.resetCodeHash = body.resetToken === null ? null : String(body.resetToken);
  if (body.resetTokenExpiry !== undefined) user.resetCodeExpiresAt = toDate(body.resetTokenExpiry);
  user.updatedAt = new Date();
  return user;
}
