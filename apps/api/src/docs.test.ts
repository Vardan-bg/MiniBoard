import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildApp } from './app.js';
import { loadConfig } from './config.js';

interface OpenApiParameter {
  name: string;
  in: string;
  required?: boolean;
}

interface OpenApiOperation {
  summary?: string;
  tags?: string[];
  parameters?: OpenApiParameter[];
  requestBody?: {
    content?: Record<string, { schema?: { properties?: Record<string, unknown> } }>;
  };
  responses?: Record<string, unknown>;
}

interface OpenApiDocument {
  openapi: string;
  info: {
    title: string;
    description: string;
    version: string;
  };
  paths: Record<string, Record<string, OpenApiOperation>>;
}

function createTestApp() {
  return buildApp(loadConfig({ NODE_ENV: 'test' }), { logger: false });
}

test('GET /docs/json returns OpenAPI document generated from Zod route schemas', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/docs/json' });
    const spec = response.json() as OpenApiDocument;
    const healthPath = spec.paths['/health'];
    const tasksPath = spec.paths['/tasks'];
    const taskByIdPath = spec.paths['/tasks/{id}'];

    assert.equal(response.statusCode, 200);
    assert.match(response.headers['content-type'] ?? '', /^application\/json/);
    assert.match(spec.openapi, /^3\./);
    assert.equal(spec.info.title, 'MiniBoard API');
    assert.equal(spec.info.version, '0.1.0');
    assert.equal(typeof spec.info.description, 'string');
    assert.ok(spec.info.description.length > 0);

    assert.ok(healthPath?.get);
    assert.deepEqual(healthPath.get.tags, ['Health']);
    assert.equal(healthPath.get.summary, 'Check API health');
    assert.ok(healthPath.get.responses?.['200']);

    assert.ok(tasksPath?.get);
    assert.deepEqual(tasksPath.get.tags, ['Tasks']);
    assert.equal(tasksPath.get.summary, 'List tasks');
    for (const name of ['q', 'status', 'priority', 'sort', 'page', 'pageSize']) {
      assert.ok(
        tasksPath.get.parameters?.some((p) => p.in === 'query' && p.name === name),
        `missing query parameter ${name}`,
      );
    }
    assert.ok(tasksPath.get.responses?.['200']);

    assert.ok(tasksPath.post);
    assert.equal(tasksPath.post.summary, 'Create a task');
    const createBodyProperties =
      tasksPath.post.requestBody?.content?.['application/json']?.schema?.properties ?? {};
    for (const name of ['title', 'status', 'priority']) {
      assert.ok(createBodyProperties[name], `missing create body property ${name}`);
    }
    assert.ok(tasksPath.post.responses?.['201']);

    assert.ok(taskByIdPath?.get);
    assert.equal(taskByIdPath.get.summary, 'Get a task by id');
    assert.ok(
      taskByIdPath.get.parameters?.some(
        (p) => p.in === 'path' && p.name === 'id' && p.required === true,
      ),
    );
    assert.ok(taskByIdPath.get.responses?.['200']);

    assert.ok(taskByIdPath.patch);
    assert.equal(taskByIdPath.patch.summary, 'Update a task');
    assert.ok(taskByIdPath.patch.requestBody?.content?.['application/json']?.schema);
    assert.ok(taskByIdPath.patch.responses?.['200']);

    assert.ok(taskByIdPath.delete);
    assert.equal(taskByIdPath.delete.summary, 'Delete a task');
    assert.ok(taskByIdPath.delete.responses?.['204']);

    assert.equal(
      Object.keys(spec.paths).some((path) => path.startsWith('/docs')),
      false,
    );
  } finally {
    await app.close();
  }
});

test('GET /docs serves Swagger UI with the configured theme title', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/docs' });

    assert.equal(response.statusCode, 200);
    assert.match(response.headers['content-type'] ?? '', /^text\/html/);
    assert.ok(response.body.includes('<title>MiniBoard API Docs</title>'));
    assert.ok(response.body.includes('swagger-ui'));
  } finally {
    await app.close();
  }
});

test('GET /docs/yaml returns the OpenAPI document as YAML', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/docs/yaml' });

    assert.equal(response.statusCode, 200);
    assert.match(response.headers['content-type'] ?? '', /^application\/x-yaml/);
    assert.ok(response.body.includes('openapi: 3.'));
    assert.ok(response.body.includes('title: MiniBoard API'));
  } finally {
    await app.close();
  }
});
