import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

import { AppError } from '../errors.js';
import type { TaskRepository } from './repository.js';
import {
  createTaskBodySchema,
  listQuerySchema,
  taskListResponseSchema,
  taskParamsSchema,
  taskSchema,
  updateTaskBodySchema,
} from './schemas.js';

export function createTasksRoutes(repository: TaskRepository): FastifyPluginAsyncZod {
  return async (app) => {
    app.get(
      '/',
      {
        schema: {
          tags: ['Tasks'],
          summary: 'List tasks',
          description: 'Returns a paginated, filtered, and sorted list of tasks.',
          querystring: listQuerySchema,
          response: {
            200: taskListResponseSchema,
          },
        },
      },
      async (request) => repository.list(request.query),
    );

    app.post(
      '/',
      {
        schema: {
          tags: ['Tasks'],
          summary: 'Create a task',
          description: 'Creates a task with defaults for omitted fields.',
          body: createTaskBodySchema,
          response: {
            201: taskSchema,
          },
        },
      },
      async (request, reply) => {
        const task = await repository.create(request.body);
        reply.code(201).header('Location', `/tasks/${task.id}`);
        return task;
      },
    );

    app.get(
      '/:id',
      {
        schema: {
          tags: ['Tasks'],
          summary: 'Get a task by id',
          description: 'Returns a single task by its identifier.',
          params: taskParamsSchema,
          response: {
            200: taskSchema,
          },
        },
      },
      async (request) => {
        const task = await repository.findById(request.params.id);

        if (task === null) {
          throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
        }

        return task;
      },
    );

    app.patch(
      '/:id',
      {
        schema: {
          tags: ['Tasks'],
          summary: 'Update a task',
          description: 'Partially updates the provided fields of an existing task.',
          params: taskParamsSchema,
          body: updateTaskBodySchema,
          response: {
            200: taskSchema,
          },
        },
      },
      async (request) => {
        const patch = request.body;

        if (Object.values(patch).every((value) => value === undefined)) {
          throw new AppError(422, 'EMPTY_PATCH', 'At least one field must be provided');
        }

        const task = await repository.update(request.params.id, patch);

        if (task === null) {
          throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
        }

        return task;
      },
    );

    app.delete(
      '/:id',
      {
        schema: {
          tags: ['Tasks'],
          summary: 'Delete a task',
          description: 'Deletes a task by its identifier and returns no content.',
          params: taskParamsSchema,
          response: {
            204: taskSchema.nullable(),
          },
        },
      },
      async (request, reply) => {
        const deleted = await repository.delete(request.params.id);

        if (!deleted) {
          throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
        }

        return reply.code(204).send(null);
      },
    );
  };
}
