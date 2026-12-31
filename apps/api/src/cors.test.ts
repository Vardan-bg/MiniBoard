import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildApp } from './app.js';
import { loadConfig } from './config.js';

function createCorsTestApp(corsOrigins: string) {
  const config = loadConfig({
    NODE_ENV: 'test',
    CORS_ORIGINS: corsOrigins,
  });

  return buildApp(config, { logger: false });
}

test('loadConfig parses and validates CORS_ORIGINS', () => {
  const config = loadConfig({
    CORS_ORIGINS: 'http://localhost:3000, https://app.example.com',
  });
  assert.deepEqual(config.corsOrigins, ['http://localhost:3000', 'https://app.example.com']);

  const emptyConfig = loadConfig({ CORS_ORIGINS: '' });
  assert.deepEqual(emptyConfig.corsOrigins, []);

  const missingConfig = loadConfig({});
  assert.deepEqual(missingConfig.corsOrigins, []);

  for (const invalid of ['localhost:3000', 'http://x/', '*']) {
    assert.throws(
      () => loadConfig({ CORS_ORIGINS: invalid }),
      (error: unknown) => error instanceof Error && error.message.includes('CORS_ORIGINS'),
      `expected CORS_ORIGINS validation error for ${JSON.stringify(invalid)}`,
    );
  }
});

test('CORS allows configured origin and omits header for foreign origin', async () => {
  const app = createCorsTestApp('http://localhost:3000');

  try {
    const allowed = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { origin: 'http://localhost:3000' },
    });
    assert.equal(allowed.statusCode, 200);
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:3000');

    const foreign = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { origin: 'https://evil.example' },
    });
    assert.equal(foreign.statusCode, 200);
    assert.equal(foreign.headers['access-control-allow-origin'], undefined);

    const withoutOrigin = await app.inject({ method: 'GET', url: '/health' });
    assert.equal(withoutOrigin.statusCode, 200);
    assert.deepEqual(withoutOrigin.json(), { status: 'ok' });
    assert.equal(withoutOrigin.headers['access-control-allow-origin'], undefined);
  } finally {
    await app.close();
  }
});

test('CORS preflight handles PATCH and DELETE for allowed origins', async () => {
  const app = createCorsTestApp('http://localhost:3000');

  try {
    const preflight = await app.inject({
      method: 'OPTIONS',
      url: '/tasks',
      headers: {
        origin: 'http://localhost:3000',
        'access-control-request-method': 'PATCH',
      },
    });

    assert.equal(preflight.statusCode, 204);
    assert.equal(preflight.headers['access-control-allow-origin'], 'http://localhost:3000');
    const allowedMethods = String(preflight.headers['access-control-allow-methods'] ?? '');
    assert.match(allowedMethods, /\bPATCH\b/);
    assert.match(allowedMethods, /\bDELETE\b/);

    const foreignPreflight = await app.inject({
      method: 'OPTIONS',
      url: '/tasks',
      headers: {
        origin: 'https://evil.example',
        'access-control-request-method': 'PATCH',
      },
    });
    assert.equal(foreignPreflight.headers['access-control-allow-origin'], undefined);
  } finally {
    await app.close();
  }
});
