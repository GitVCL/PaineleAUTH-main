/**
 * Utilitários HTTP: wrapper de handlers async, envio de problem+json e
 * mapeamento de erros arbitrários → RFC 7807 (mesmo padrão dos gateways).
 */
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError } from 'zod';
import { AppError, isAppError, type ProblemDetails } from './errors/app-error.js';
import { logger } from './logger.js';

/** Envolve um handler async para que rejeições cheguem ao error handler do Express. */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

/** Converte qualquer erro em um ProblemDetails RFC 7807 + status HTTP. */
export function toProblemDetails(error: unknown): { status: number; body: ProblemDetails; headers?: Record<string, string> } {
  if (isAppError(error)) {
    return { status: error.status, body: error.toProblemDetails(), ...(error.headers ? { headers: error.headers } : {}) };
  }

  if (error instanceof ZodError) {
    return {
      status: 400,
      body: {
        type: 'about:blank',
        title: 'Requisição inválida',
        status: 400,
        detail: error.issues
          .map((issue) => `${issue.path.join('.') || '(raiz)'}: ${issue.message}`)
          .join('; '),
        code: 'validation_error',
      },
    };
  }

  logger.error({ err: error }, 'erro não tratado');
  const appError = new AppError({
    status: 500,
    code: 'internal_error',
    title: 'Erro interno',
    detail: 'Ocorreu um erro inesperado ao processar a requisição.',
  });
  return { status: appError.status, body: appError.toProblemDetails() };
}

/** Responde um erro no formato application/problem+json. */
export function sendProblem(res: Response, error: unknown): void {
  const { status, body, headers } = toProblemDetails(error);
  if (headers) res.set(headers);
  res.status(status).type('application/problem+json').json(body);
}

/** Middleware 404 (última rota do Express, antes do error handler). */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).type('application/problem+json').json({
    type: 'about:blank',
    title: 'Não encontrado',
    status: 404,
    code: 'route_not_found',
  });
}

/** Middleware de erro do Express (precisa dos 4 parâmetros para ser reconhecido). */
export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  sendProblem(res, error);
}
