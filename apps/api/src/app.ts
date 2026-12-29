import Fastify, { type FastifyInstance } from 'fastify';

import type { Config } from './config.js';

export interface BuildAppOptions {
  logger?: boolean;
}

export function buildApp(config: Config, options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({
    logger:
      options.logger === false
        ? false
        : {
            level: config.LOG_LEVEL,
            redact: ['req.headers.authorization', 'req.headers.cookie'],
          },
  });

  app.get('/health', async () => ({ status: 'ok' }));

  return app;
}
