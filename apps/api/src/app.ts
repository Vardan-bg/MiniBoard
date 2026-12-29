import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyInstance } from 'fastify';

import type { Config } from './config.js';
import { healthRoutes } from './routes/health.js';

export interface BuildAppOptions {
  logger?: boolean;
}

export function buildApp(config: Config, options: BuildAppOptions = {}): FastifyInstance {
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
  });

  app.register(healthRoutes);

  return app;
}
