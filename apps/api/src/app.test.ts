import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';

import { buildApp } from './app.js';
import { loadConfig } from './config.js';
import { AppError } from './errors.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function createTestApp() {
  return buildApp(loadConfig({ NODE_ENV: 'test' }), { logger: false });
}

test('GET /health responds with ok', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/health' });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: 'ok' });
  } finally {
    await app.close();
  }
});

test('unknown URL returns NOT_FOUND envelope', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/unknown-route' });
    const body = response.json();

    assert.equal(response.statusCode, 404);
    assert.match(response.headers['content-type'] ?? '', /^application\/json/);
    assert.equal(response.body.includes('<html'), false);
    assert.equal(body.error.code, 'NOT_FOUND');
    assert.equal(body.error.message, 'Route not found');
    assert.equal(typeof body.error.requestId, 'string');
    assert.match(body.error.requestId, UUID_PATTERN);
    assert.equal('stack' in body.error, false);
    assert.equal(response.body.includes('"stack"'), false);
  } finally {
    await app.close();
  }
});

test('validation error returns VALIDATION_ERROR envelope with details', async () => {
  const app = createTestApp();

  app.get(
    '/test-validation',
    {
      schema: {
        querystring: z.object({
          page: z.coerce.number().int().min(1),
        }),
      },
    },
    async () => ({ ok: true }),
  );

  try {
    const response = await app.inject({ method: 'GET', url: '/test-validation?page=0' });
    const body = response.json();

    assert.equal(response.statusCode, 400);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.equal(typeof body.error.requestId, 'string');
    assert.match(body.error.requestId, UUID_PATTERN);
    assert.ok(Array.isArray(body.error.details));
    assert.ok(body.error.details.length > 0);
    assert.equal(body.error.details[0].path, 'page');
    assert.equal(typeof body.error.details[0].message, 'string');
    assert.equal('stack' in body.error, false);
    assert.equal(response.body.includes('"stack"'), false);
  } finally {
    await app.close();
  }
});

test('AppError returns its status, code, message, and requestId', async () => {
  const app = createTestApp();

  app.get('/test-app-error', async () => {
    throw new AppError(422, 'TASK_UNPROCESSABLE', 'Task cannot be processed');
  });

  try {
    const response = await app.inject({ method: 'GET', url: '/test-app-error' });
    const body = response.json();

    assert.equal(response.statusCode, 422);
    assert.equal(body.error.code, 'TASK_UNPROCESSABLE');
    assert.equal(body.error.message, 'Task cannot be processed');
    assert.equal(typeof body.error.requestId, 'string');
    assert.match(body.error.requestId, UUID_PATTERN);
    assert.equal('stack' in body.error, false);
  } finally {
    await app.close();
  }
});

test('malformed JSON body returns a 400 client error envelope', async () => {
  const app = createTestApp();

  app.post('/test-json', async () => ({ ok: true }));

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/test-json',
      headers: { 'content-type': 'application/json' },
      payload: '{bad',
    });
    const body = response.json();

    assert.equal(response.statusCode, 400);
    assert.equal(body.error.code, 'FST_ERR_CTP_INVALID_JSON_BODY');
    assert.equal(body.error.message, 'Bad Request');
    assert.equal(typeof body.error.requestId, 'string');
    assert.match(body.error.requestId, UUID_PATTERN);
    assert.equal('stack' in body.error, false);
    assert.equal(response.body.includes('"stack"'), false);
  } finally {
    await app.close();
  }
});

test('unexpected error returns sanitized INTERNAL_ERROR envelope', async () => {
  const app = createTestApp();

  app.get('/test-unexpected-error', async () => {
    throw new Error('sensitive detail');
  });

  try {
    const response = await app.inject({ method: 'GET', url: '/test-unexpected-error' });
    const body = response.json();

    assert.equal(response.statusCode, 500);
    assert.equal(body.error.code, 'INTERNAL_ERROR');
    assert.equal(body.error.message, 'Internal server error');
    assert.equal(typeof body.error.requestId, 'string');
    assert.match(body.error.requestId, UUID_PATTERN);
    assert.equal(response.body.includes('sensitive detail'), false);
    assert.equal('stack' in body.error, false);
    assert.equal(response.body.includes('"stack"'), false);
  } finally {
    await app.close();
  }
});
