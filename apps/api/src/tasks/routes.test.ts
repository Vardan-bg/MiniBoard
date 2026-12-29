import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildApp } from '../app.js';
import { loadConfig } from '../config.js';
import { createInMemoryTaskRepository, type Task } from './repository.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function createTestApp(seed?: readonly Task[]) {
  return buildApp(loadConfig({ NODE_ENV: 'test' }), {
    logger: false,
    taskRepository: createInMemoryTaskRepository(seed),
  });
}

test('GET /tasks returns default page and metadata', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/tasks' });
    const body = response.json();

    assert.equal(response.statusCode, 200);
    assert.equal(body.total, 7);
    assert.equal(body.page, 1);
    assert.equal(body.pageSize, 10);
    assert.equal(body.totalPages, 1);
    assert.deepEqual(
      body.items.map((task: Task) => task.id),
      ['task-6', 'task-7', 'task-5', 'task-4', 'task-2', 'task-1', 'task-3'],
    );
    assert.deepEqual(Object.keys(body.items[0]).sort(), [
      'createdAt',
      'description',
      'dueDate',
      'id',
      'priority',
      'status',
      'title',
      'updatedAt',
    ]);
  } finally {
    await app.close();
  }
});

test('GET /tasks filters and searches tasks', async () => {
  const app = createTestApp();

  try {
    const searchResponse = await app.inject({ method: 'GET', url: '/tasks?q=%20release%20' });
    assert.equal(searchResponse.statusCode, 200);
    assert.deepEqual(
      searchResponse
        .json()
        .items.map((task: Task) => task.id)
        .sort(),
      ['task-2', 'task-5'],
    );

    const combinedResponse = await app.inject({
      method: 'GET',
      url: '/tasks?status=in_progress&priority=high',
    });
    assert.equal(combinedResponse.statusCode, 200);
    assert.deepEqual(
      combinedResponse.json().items.map((task: Task) => task.id),
      ['task-4'],
    );

    const statusResponse = await app.inject({ method: 'GET', url: '/tasks?status=todo' });
    assert.equal(statusResponse.json().total, 3);
  } finally {
    await app.close();
  }
});

test('GET /tasks supports sorting with stable tie-breaking', async () => {
  const app = createTestApp();

  try {
    const dueDateResponse = await app.inject({ method: 'GET', url: '/tasks?sort=dueDate' });
    assert.deepEqual(
      dueDateResponse.json().items.map((task: Task) => task.id),
      ['task-3', 'task-4', 'task-7', 'task-2', 'task-1', 'task-6', 'task-5'],
    );
    assert.equal(dueDateResponse.json().items.at(-1).dueDate, null);

    const priorityResponse = await app.inject({ method: 'GET', url: '/tasks?sort=priority' });
    assert.deepEqual(
      priorityResponse.json().items.map((task: Task) => task.id),
      ['task-1', 'task-4', 'task-2', 'task-5', 'task-7', 'task-3', 'task-6'],
    );

    const titleResponse = await app.inject({ method: 'GET', url: '/tasks?sort=title' });
    assert.deepEqual(
      titleResponse.json().items.map((task: Task) => task.id),
      ['task-7', 'task-6', 'task-4', 'task-1', 'task-5', 'task-2', 'task-3'],
    );
  } finally {
    await app.close();
  }
});

test('GET /tasks paginates and clamps page to totalPages', async () => {
  const app = createTestApp();

  try {
    const pageResponse = await app.inject({
      method: 'GET',
      url: '/tasks?sort=dueDate&page=2&pageSize=3',
    });
    const pageBody = pageResponse.json();

    assert.equal(pageResponse.statusCode, 200);
    assert.equal(pageBody.total, 7);
    assert.equal(pageBody.page, 2);
    assert.equal(pageBody.pageSize, 3);
    assert.equal(pageBody.totalPages, 3);
    assert.deepEqual(
      pageBody.items.map((task: Task) => task.id),
      ['task-2', 'task-1', 'task-6'],
    );

    const clampedResponse = await app.inject({
      method: 'GET',
      url: '/tasks?page=99&pageSize=2',
    });
    const clampedBody = clampedResponse.json();

    assert.equal(clampedResponse.statusCode, 200);
    assert.equal(clampedBody.totalPages, 4);
    assert.equal(clampedBody.page, 4);
    assert.deepEqual(
      clampedBody.items.map((task: Task) => task.id),
      ['task-3'],
    );
  } finally {
    await app.close();
  }
});

test('GET /tasks rejects invalid query parameters', async () => {
  const app = createTestApp();

  try {
    for (const query of ['page=0', 'status=bad', 'pageSize=51']) {
      const response = await app.inject({ method: 'GET', url: `/tasks?${query}` });
      const body = response.json();

      assert.equal(response.statusCode, 400);
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.match(body.error.requestId, UUID_PATTERN);
      assert.ok(body.error.details.length > 0);
      assert.equal('stack' in body.error, false);
    }
  } finally {
    await app.close();
  }
});

test('POST /tasks creates a task with defaults and Location header', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/tasks',
      payload: { title: '  New task  ' },
    });
    const task = response.json();

    assert.equal(response.statusCode, 201);
    assert.equal(response.headers.location, `/tasks/${task.id}`);
    assert.match(task.id, UUID_PATTERN);
    assert.equal(task.title, 'New task');
    assert.equal(task.description, null);
    assert.equal(task.status, 'todo');
    assert.equal(task.priority, 'medium');
    assert.equal(task.dueDate, null);
    assert.equal(typeof task.createdAt, 'string');
    assert.equal(task.createdAt, task.updatedAt);

    const getResponse = await app.inject({ method: 'GET', url: `/tasks/${task.id}` });
    assert.equal(getResponse.statusCode, 200);
    assert.deepEqual(getResponse.json(), task);

    const listResponse = await app.inject({ method: 'GET', url: '/tasks?q=new%20task' });
    const listBody = listResponse.json();
    assert.equal(listBody.total, 1);
    assert.equal(listBody.items[0].id, task.id);
  } finally {
    await app.close();
  }
});

test('POST /tasks rejects invalid task input', async () => {
  const app = createTestApp();

  try {
    for (const payload of [
      { title: '   ' },
      { title: 'a'.repeat(121) },
      { title: 'Bad date', dueDate: '2026-02-30' },
    ]) {
      const response = await app.inject({
        method: 'POST',
        url: '/tasks',
        payload,
      });
      const body = response.json();

      assert.equal(response.statusCode, 400);
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.match(body.error.requestId, UUID_PATTERN);
      assert.ok(body.error.details.length > 0);
    }
  } finally {
    await app.close();
  }
});

test('POST /tasks with malformed JSON returns 400 envelope', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/tasks',
      headers: { 'content-type': 'application/json' },
      payload: '{',
    });
    const body = response.json();

    assert.equal(response.statusCode, 400);
    assert.equal(body.error.code, 'FST_ERR_CTP_INVALID_JSON_BODY');
    assert.equal(body.error.message, 'Bad Request');
    assert.match(body.error.requestId, UUID_PATTERN);
    assert.equal('stack' in body.error, false);
  } finally {
    await app.close();
  }
});

test('GET /tasks/:id returns a task or TASK_NOT_FOUND', async () => {
  const app = createTestApp();

  try {
    const found = await app.inject({ method: 'GET', url: '/tasks/task-1' });
    assert.equal(found.statusCode, 200);
    assert.equal(found.json().id, 'task-1');

    const missing = await app.inject({ method: 'GET', url: '/tasks/missing' });
    const missingBody = missing.json();

    assert.equal(missing.statusCode, 404);
    assert.equal(missingBody.error.code, 'TASK_NOT_FOUND');
    assert.equal(missingBody.error.message, 'Task not found');
    assert.match(missingBody.error.requestId, UUID_PATTERN);
  } finally {
    await app.close();
  }
});

test('PATCH /tasks/:id partially updates a task', async () => {
  const app = createTestApp();

  try {
    const before = (await app.inject({ method: 'GET', url: '/tasks/task-1' })).json();

    const response = await app.inject({
      method: 'PATCH',
      url: '/tasks/task-1',
      payload: { title: 'Updated title', status: 'done', dueDate: null },
    });
    const updated = response.json();

    assert.equal(response.statusCode, 200);
    assert.equal(updated.id, before.id);
    assert.equal(updated.title, 'Updated title');
    assert.equal(updated.status, 'done');
    assert.equal(updated.dueDate, null);
    assert.equal(updated.description, before.description);
    assert.equal(updated.priority, before.priority);
    assert.equal(updated.createdAt, before.createdAt);
    assert.notEqual(updated.updatedAt, before.updatedAt);

    const fetched = await app.inject({ method: 'GET', url: '/tasks/task-1' });
    assert.deepEqual(fetched.json(), updated);
  } finally {
    await app.close();
  }
});

test('PATCH /tasks/:id rejects empty, invalid, and missing task patches', async () => {
  const app = createTestApp();

  try {
    const emptyPatch = await app.inject({
      method: 'PATCH',
      url: '/tasks/task-1',
      payload: {},
    });
    const emptyBody = emptyPatch.json();
    assert.equal(emptyPatch.statusCode, 422);
    assert.equal(emptyBody.error.code, 'EMPTY_PATCH');
    assert.equal(emptyBody.error.message, 'At least one field must be provided');
    assert.match(emptyBody.error.requestId, UUID_PATTERN);

    const invalidField = await app.inject({
      method: 'PATCH',
      url: '/tasks/task-1',
      payload: { status: 'bad' },
    });
    assert.equal(invalidField.statusCode, 400);
    assert.equal(invalidField.json().error.code, 'VALIDATION_ERROR');

    const missingTask = await app.inject({
      method: 'PATCH',
      url: '/tasks/missing',
      payload: { title: 'Still missing' },
    });
    assert.equal(missingTask.statusCode, 404);
    assert.equal(missingTask.json().error.code, 'TASK_NOT_FOUND');
  } finally {
    await app.close();
  }
});

test('DELETE /tasks/:id returns 204 and then the task is gone', async () => {
  const app = createTestApp();

  try {
    const deleted = await app.inject({ method: 'DELETE', url: '/tasks/task-1' });
    assert.equal(deleted.statusCode, 204);
    assert.equal(deleted.body, '');

    const fetched = await app.inject({ method: 'GET', url: '/tasks/task-1' });
    assert.equal(fetched.statusCode, 404);
    assert.equal(fetched.json().error.code, 'TASK_NOT_FOUND');

    const list = await app.inject({ method: 'GET', url: '/tasks?pageSize=50' });
    assert.equal(list.json().total, 6);
  } finally {
    await app.close();
  }
});

test('DELETE /tasks/:id returns 404 for a missing task', async () => {
  const app = createTestApp();

  try {
    const response = await app.inject({ method: 'DELETE', url: '/tasks/missing' });

    assert.equal(response.statusCode, 404);
    assert.equal(response.json().error.code, 'TASK_NOT_FOUND');
  } finally {
    await app.close();
  }
});
