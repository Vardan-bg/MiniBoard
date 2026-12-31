import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import type { Config } from './config.js';
import { errorHandler } from './plugins/error-handler.js';
import { healthRoutes } from './routes/health.js';
import { createInMemoryTaskRepository, type TaskRepository } from './tasks/repository.js';
import { createTasksRoutes } from './tasks/routes.js';

// Prefix-scoped `/` routes are reported by Fastify with a trailing slash, while
// the canonical runtime path is `/tasks`. Keep that canonical path in the spec.
const swaggerTransform: typeof jsonSchemaTransform = (document) => {
  const result = jsonSchemaTransform(document);
  const url =
    result.url.length > 1 && result.url.endsWith('/') ? result.url.slice(0, -1) : result.url;

  return { ...result, url };
};

export interface BuildAppOptions {
  logger?: boolean;
  taskRepository?: TaskRepository;
}

export function buildApp(config: Config, options: BuildAppOptions = {}) {
  const app = Fastify({
    genReqId: () => randomUUID(),
    logger:
      options.logger === false
        ? false
        : {
            level: config.LOG_LEVEL,
            redact: {
              paths: [
                'req.headers.authorization',
                'req.headers.cookie',
                'res.headers["set-cookie"]',
              ],
              censor: '[redacted]',
            },
          },
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(errorHandler);
  app.register(swagger, {
    openapi: {
      info: {
        title: 'MiniBoard API',
        description: 'Task management REST API for MiniBoard.',
        version: '0.1.0',
      },
      tags: [
        { name: 'Health', description: 'Service health checks' },
        { name: 'Tasks', description: 'Task management operations' },
      ],
    },
    transform: swaggerTransform,
  });
  app.register(swaggerUi, {
    routePrefix: '/docs',
    theme: { title: 'MiniBoard API Docs' },
  });
  app.register(cors, {
    origin: config.corsOrigins,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  app.register(healthRoutes);
  app.register(createTasksRoutes(options.taskRepository ?? createInMemoryTaskRepository()), {
    prefix: '/tasks',
  });

  return app;
}

export type AppInstance = ReturnType<typeof buildApp>;
