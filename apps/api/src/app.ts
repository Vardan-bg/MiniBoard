import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import type { Config } from './config.js';
import { errorHandler } from './plugins/error-handler.js';
import { healthRoutes } from './routes/health.js';

export interface BuildAppOptions {
  logger?: boolean;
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
  app.register(healthRoutes);

  return app;
}

export type AppInstance = ReturnType<typeof buildApp>;
