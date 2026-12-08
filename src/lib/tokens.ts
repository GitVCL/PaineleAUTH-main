/**
 * Emissão e verificação dos 3 tokens (padrão da seção 1.5 do TUTORIAL):
 *  - accessToken  → usado no `Authorization: Bearer`.
 *  - idToken      → carrega atributos do usuário (nome/e-mail).
 *  - refreshToken → opaco para o cliente; usado em /auth/refresh.
 *
 * Divergência assumida: em vez do Cognito, os tokens são JWT assinados com
 * JWT_SECRET. O campo `ver` (token_version) permite invalidação no logout.
 */
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../shared/errors/app-error.js';
import type { User } from '../entities/user.entity.js';

const ISSUER = 'painele-auth';

export interface AccessClaims {
  sub: string;
  email: string;
  tokenUse: 'access';
  ver: number;
}

export interface IdClaims {
  sub: string;
  email: string;
  name: string | null;
  tokenUse: 'id';
  ver: number;
}

export interface RefreshClaims {
  sub: string;
  tokenUse: 'refresh';
  ver: number;
}

export interface TokenBundle {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

function sign(payload: object, ttlSeconds: number): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: ttlSeconds, issuer: ISSUER });
}

/** Emite os 3 tokens para um usuário. */
export function issueTokens(user: Pick<User, 'id' | 'email' | 'name' | 'tokenVersion'>): TokenBundle {
  const ver = user.tokenVersion ?? 0;
  const accessToken = sign({ sub: user.id, email: user.email, tokenUse: 'access', ver }, env.JWT_ACCESS_TTL_SECONDS);
  const idToken = sign({ sub: user.id, email: user.email, name: user.name, tokenUse: 'id', ver }, env.JWT_ACCESS_TTL_SECONDS);
  const refreshToken = sign({ sub: user.id, tokenUse: 'refresh', ver }, env.JWT_REFRESH_TTL_SECONDS);
  return {
    accessToken,
    idToken,
    refreshToken,
    expiresIn: env.JWT_ACCESS_TTL_SECONDS,
    tokenType: 'Bearer',
  };
}

/** Valida um accessToken (Authorization: Bearer). */
export function verifyAccessToken(token: string): AccessClaims {
  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { issuer: ISSUER }) as jwt.JwtPayload;
  } catch {
    throw AppError.unauthorized('Token de acesso inválido ou expirado.', 'invalid_access_token');
  }
  if (payload.tokenUse !== 'access' || typeof payload.sub !== 'string') {
    throw AppError.unauthorized('Token de acesso inválido.', 'invalid_access_token');
  }
  return {
    sub: payload.sub,
    email: String(payload.email ?? ''),
    tokenUse: 'access',
    ver: Number(payload.ver ?? 0),
  };
}

/** Valida um refreshToken. */
export function verifyRefreshToken(token: string): RefreshClaims {
  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { issuer: ISSUER }) as jwt.JwtPayload;
  } catch {
    throw AppError.unauthorized('Refresh token inválido ou expirado.', 'invalid_refresh_token');
  }
  if (payload.tokenUse !== 'refresh' || typeof payload.sub !== 'string') {
    throw AppError.unauthorized('Refresh token inválido.', 'invalid_refresh_token');
  }
  return { sub: payload.sub, tokenUse: 'refresh', ver: Number(payload.ver ?? 0) };
}
