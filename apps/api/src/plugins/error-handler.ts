import { STATUS_CODES } from 'node:http';
import type { FastifyError, FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';

import { AppError } from '../errors.js';

function isClientHttpError(error: unknown): error is FastifyError & { statusCode: number } {
  if (typeof error !== 'object' || error === null) return false;

  const candidate = error as Partial<FastifyError>;
  return (
    typeof candidate.statusCode === 'number' &&
    candidate.statusCode >= 400 &&
    candidate.statusCode < 500
  );
}

async function errorHandlerPlugin(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      request.log.warn({ err: error }, 'Request validation failed');

      return reply.code(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          requestId: request.id,
          details: error.validation.map((issue) => ({
            path: (issue.instancePath ?? '').replace(/^\//, '').replaceAll('/', '.'),
            message: issue.message ?? 'Invalid value',
          })),
        },
      });
    }

    if (error instanceof AppError) {
      request.log.warn({ err: error }, 'Request failed with application error');

      return reply.code(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          requestId: request.id,
          ...(error.details !== undefined ? { details: error.details } : {}),
        },
      });
    }

    if (isClientHttpError(error)) {
      request.log.warn({ err: error }, 'Request failed with client error');

      return reply.code(error.statusCode).send({
        error: {
          code: error.code || 'BAD_REQUEST',
          message: STATUS_CODES[error.statusCode] ?? 'Bad Request',
          requestId: request.id,
        },
      });
    }

    request.log.error(
      { err: error instanceof Error ? error : new Error('Non-Error value thrown') },
      'Unhandled error',
    );

    return reply.code(500).send({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
        requestId: request.id,
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    request.log.warn({ method: request.method, url: request.url }, 'Route not found');

    return reply.code(404).send({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
        requestId: request.id,
      },
    });
  });
}

export const errorHandler = fp(errorHandlerPlugin, {
  name: 'error-handler',
});
