/**
 * Domain error mapped to a client-facing HTTP response.
 * Use for expected 4xx failures (400, 404, 409, 422, ...), not for 500
 * internal errors.
 */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
