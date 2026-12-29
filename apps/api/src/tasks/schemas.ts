import { z } from 'zod';

import { TASK_PRIORITIES, TASK_SORTS, TASK_STATUSES } from './repository.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const taskStatusSchema = z.enum(TASK_STATUSES).describe('Task status');
export const taskPrioritySchema = z.enum(TASK_PRIORITIES).describe('Task priority');
export const taskSortSchema = z.enum(TASK_SORTS).describe('Task sort order');

export const titleSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .describe('Task title (1-120 characters)');
export const descriptionSchema = z
  .string()
  .trim()
  .max(1000)
  .describe('Task description (up to 1000 characters)');
export const dateSchema = z
  .string()
  .refine(isValidDateString, { message: 'Invalid date, expected YYYY-MM-DD' })
  .describe('Date in YYYY-MM-DD format');

export const taskParamsSchema = z.object({
  id: z.string().min(1).describe('Task identifier'),
});

export const listQuerySchema = z.object({
  q: z.string().optional().describe('Case-insensitive search in title and description'),
  status: taskStatusSchema.optional().describe('Filter by task status'),
  priority: taskPrioritySchema.optional().describe('Filter by task priority'),
  sort: taskSortSchema.default('newest').describe('Sort order'),
  page: z.coerce.number().int().min(1).default(1).describe('1-based page number'),
  pageSize: z.coerce.number().int().min(1).max(50).default(10).describe('Items per page (max 50)'),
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
