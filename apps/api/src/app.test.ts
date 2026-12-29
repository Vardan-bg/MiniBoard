import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildApp } from './app.js';
import { loadConfig } from './config.js';

test('GET /health responds with ok', async () => {
  const config = loadConfig({ NODE_ENV: 'test' });
  const app = buildApp(config, { logger: false });

  try {
    const response = await app.inject({ method: 'GET', url: '/health' });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: 'ok' });
  } finally {
    await app.close();
  }
});
