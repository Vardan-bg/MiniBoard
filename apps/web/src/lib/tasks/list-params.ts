import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from '@/lib/mock/type';

export const PAGE_SIZE = 10;

export type TaskSort = 'newest' | 'dueDate' | 'priority' | 'title';

export interface TaskListQuery {
  q: string;
  status: TaskStatus | undefined;
  priority: TaskPriority | undefined;
  sort: TaskSort;
  page: number;
}

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}

function isTaskPriority(value: string): value is TaskPriority {
  return TASK_PRIORITIES.some((priority) => priority === value);
}

function isTaskSort(value: string): value is TaskSort {
  return ['newest', 'dueDate', 'priority', 'title'].some((sort) => sort === value);
}

function parsePage(value: string): number {
  if (!/^\d+$/.test(value)) return 1;

  const page = Number(value);
  if (!Number.isSafeInteger(page)) return Number.MAX_SAFE_INTEGER;

  return Math.max(page, 1);
}

export async function parseTaskListParams(
  searchParams: PageProps<'/tasks'>['searchParams'],
): Promise<TaskListQuery> {
  const params = await searchParams;

  const q = firstValue(params.q).trim();

  const statusValue = firstValue(params.status);
  const status = isTaskStatus(statusValue) ? statusValue : undefined;

  const priorityValue = firstValue(params.priority);
  const priority = isTaskPriority(priorityValue) ? priorityValue : undefined;

  const sortValue = firstValue(params.sort);
  const sort = isTaskSort(sortValue) ? sortValue : 'newest';

  const page = parsePage(firstValue(params.page));

  return { q, status, priority, sort, page };
}
