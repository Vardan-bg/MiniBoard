import { randomUUID } from 'node:crypto';

export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;
export const TASK_SORTS = ['newest', 'dueDate', 'priority', 'title'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export type TaskSort = (typeof TASK_SORTS)[number];

export interface TaskInput {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface Task extends TaskInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskPatch = Partial<TaskInput>;

export interface TaskListQuery {
  q?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  sort?: TaskSort;
  page?: number;
  pageSize?: number;
}

export interface TaskPageResult {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TaskRepository {
  list(query?: TaskListQuery): Promise<TaskPageResult>;
  findById(id: string): Promise<Task | null>;
  create(input: TaskInput): Promise<Task>;
  update(id: string, patch: TaskPatch): Promise<Task | null>;
  delete(id: string): Promise<boolean>;
}

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export const DEFAULT_TASKS: readonly Task[] = [
  {
    id: 'task-1',
    title: 'Plan January sprint',
    description: 'Prepare agenda and priorities for the first sprint of the year.',
    status: 'todo',
    priority: 'high',
    dueDate: '2027-01-05',
    createdAt: '2026-12-15T09:00:00.000Z',
    updatedAt: '2026-12-28T10:30:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Review pull requests',
    description: 'Check pending API changes before the release.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-31',
    createdAt: '2026-12-18T11:15:00.000Z',
    updatedAt: '2026-12-29T14:20:00.000Z',
  },
  {
    id: 'task-3',
    title: 'Update onboarding docs',
    description: 'Refresh setup steps for the new backend service.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-24',
    createdAt: '2026-12-10T08:45:00.000Z',
    updatedAt: '2026-12-24T16:00:00.000Z',
  },
  {
    id: 'task-4',
    title: 'Fix login redirect',
    description: 'Return users to their original task after signing in.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-28',
    createdAt: '2026-12-20T13:10:00.000Z',
    updatedAt: '2026-12-29T09:05:00.000Z',
  },
  {
    id: 'task-5',
    title: 'Prepare release notes',
    description: 'Summarize new features and fixes for the December release.',
    status: 'todo',
    priority: 'medium',
    dueDate: null,
    createdAt: '2026-12-22T10:00:00.000Z',
    updatedAt: '2026-12-22T10:00:00.000Z',
  },
  {
    id: 'task-6',
    title: 'Audit dependencies',
    description: null,
    status: 'todo',
    priority: 'low',
    dueDate: '2027-01-15',
    createdAt: '2026-12-27T15:30:00.000Z',
    updatedAt: '2026-12-27T15:30:00.000Z',
  },
  {
    id: 'task-7',
    title: 'Add health check tests',
    description: 'Cover the health endpoint with fastify.inject.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-29',
    createdAt: '2026-12-26T09:40:00.000Z',
    updatedAt: '2026-12-29T18:10:00.000Z',
  },
];

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function cloneTask(task: Task): Task {
  return { ...task };
}

function compareTasks(a: Task, b: Task, sort: TaskSort): number {
  let order = 0;

  switch (sort) {
    case 'newest':
      order = b.createdAt.localeCompare(a.createdAt);
      break;
    case 'dueDate':
      if (a.dueDate === null) {
        order = b.dueDate === null ? 0 : 1;
      } else if (b.dueDate === null) {
        order = -1;
      } else {
        order = a.dueDate.localeCompare(b.dueDate);
      }
      break;
    case 'priority':
      order = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      break;
    case 'title':
      order = a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
      break;
  }

  return order || a.id.localeCompare(b.id);
}

export function createInMemoryTaskRepository(
  seed: readonly Task[] = DEFAULT_TASKS,
): TaskRepository {
  const tasks = seed.map(cloneTask);

  return {
    async list(query: TaskListQuery = {}): Promise<TaskPageResult> {
      const needle = (query.q ?? '').trim().toLowerCase();

      const filtered = tasks.filter((task) => {
        if (query.status !== undefined && task.status !== query.status) return false;
        if (query.priority !== undefined && task.priority !== query.priority) return false;
        if (!needle) return true;

        const text = `${task.title} ${task.description ?? ''}`.toLowerCase();
        return text.includes(needle);
      });

      const sort = query.sort ?? 'newest';
      const sorted = [...filtered].sort((a, b) => compareTasks(a, b, sort));

      const rawPageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
      const pageSize = Number.isFinite(rawPageSize)
        ? Math.min(Math.max(Math.trunc(rawPageSize), 1), MAX_PAGE_SIZE)
        : DEFAULT_PAGE_SIZE;

      const rawPage = query.page ?? 1;
      const requestedPage = Number.isFinite(rawPage) ? Math.max(1, Math.trunc(rawPage)) : 1;

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const page = Math.min(requestedPage, totalPages);
      const start = (page - 1) * pageSize;

      return {
        items: sorted.slice(start, start + pageSize).map(cloneTask),
        total,
        page,
        pageSize,
        totalPages,
      };
    },

    async findById(id: string): Promise<Task | null> {
      const task = tasks.find((item) => item.id === id);
      return task ? cloneTask(task) : null;
    },

    async create(input: TaskInput): Promise<Task> {
      const now = new Date().toISOString();
      const task: Task = {
        id: randomUUID(),
        ...input,
        createdAt: now,
        updatedAt: now,
      };

      tasks.push(task);
      return cloneTask(task);
    },

    async update(id: string, patch: TaskPatch): Promise<Task | null> {
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return null;

      const existing = tasks[index];
      if (!existing) return null;

      const updatedTask: Task = {
        ...existing,
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.description !== undefined ? { description: patch.description } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
        ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate } : {}),
        updatedAt: new Date().toISOString(),
      };

      tasks[index] = updatedTask;
      return cloneTask(updatedTask);
    },

    async delete(id: string): Promise<boolean> {
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) return false;

      tasks.splice(index, 1);
      return true;
    },
  };
}
