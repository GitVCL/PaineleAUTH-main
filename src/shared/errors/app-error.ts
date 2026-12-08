/**
 * Erros RFC 7807 (application/problem+json) — mesma convenção dos gateways.
 * Toda resposta de erro carrega: type, title, status, detail e code.
 */

export interface AppErrorOptions {
  title: string;
  status?: number;
  code?: string;
  detail?: string;
  type?: string;
  headers?: Record<string, string>;
  cause?: unknown;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  code: string;
}

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly title: string;
  public readonly detail?: string;
  public readonly type: string;
  public readonly headers?: Record<string, string>;

  constructor(options: AppErrorOptions) {
    super(options.detail ?? options.title, options.cause ? { cause: options.cause } : undefined);
    this.name = 'AppError';
    this.status = options.status ?? 500;
    this.code = options.code ?? 'internal_error';
    this.title = options.title;
    this.type = options.type ?? `https://painele.dev/errors/${this.code}`;
    if (options.detail !== undefined) this.detail = options.detail;
    if (options.headers !== undefined) this.headers = options.headers;
  }

  toProblemDetails(): ProblemDetails {
    return {
      type: this.type,
      title: this.title,
      status: this.status,
      ...(this.detail !== undefined ? { detail: this.detail } : {}),
      code: this.code,
    };
  }

  static badRequest(detail: string, code = 'bad_request'): AppError {
    return new AppError({ status: 400, code, title: 'Requisição inválida', detail });
  }

  static unauthorized(detail: string, code = 'unauthorized'): AppError {
    return new AppError({ status: 401, code, title: 'Não autorizado', detail });
  }

  static forbidden(detail: string, code = 'forbidden'): AppError {
    return new AppError({ status: 403, code, title: 'Acesso negado', detail });
  }

  static notFound(detail: string, code = 'not_found'): AppError {
    return new AppError({ status: 404, code, title: 'Não encontrado', detail });
  }

  static conflict(detail: string, code = 'conflict'): AppError {
    return new AppError({ status: 409, code, title: 'Conflito', detail });
  }

  static unprocessable(detail: string, code = 'unprocessable_entity'): AppError {
    return new AppError({ status: 422, code, title: 'Entidade não processável', detail });
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
