import { z } from 'zod';

import { TASK_PRIORITIES, TASK_SORTS, TASK_STATUSES } from './repository.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const taskStatusSchema = z.enum(TASK_STATUSES);
export const taskPrioritySchema = z.enum(TASK_PRIORITIES);
export const taskSortSchema = z.enum(TASK_SORTS);

export const titleSchema = z.string().trim().min(1).max(120);
export const descriptionSchema = z.string().trim().max(1000);
export const dateSchema = z
  .string()
  .refine(isValidDateString, { message: 'Invalid date, expected YYYY-MM-DD' });

export const taskParamsSchema = z.object({
  id: z.string().min(1),
});

export const listQuerySchema = z.object({
  q: z.string().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  sort: taskSortSchema.default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

export const createTaskBodySchema = z.object({
  title: titleSchema,
  description: descriptionSchema.nullable().optional().default(null),
  status: taskStatusSchema.default('todo'),
  priority: taskPrioritySchema.default('medium'),
  dueDate: dateSchema.nullable().optional().default(null),
});

export const updateTaskBodySchema = z.object({
  title: titleSchema.optional(),
  description: descriptionSchema.nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  dueDate: dateSchema.nullable().optional(),
});

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  dueDate: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const taskListResponseSchema = z.object({
  items: z.array(taskSchema),
  total: z.number().int(),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalPages: z.number().int(),
});
