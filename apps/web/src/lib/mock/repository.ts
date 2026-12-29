import { mockTasks, mockUser } from './data';
import type { Task, TaskInput, TaskPriority, TaskStats, User } from './type';
import { PAGE_SIZE, type TaskListQuery } from '@/lib/tasks/list-params';

const MOCK_DELAY_MS = 300;

export interface TaskPageResult {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Mock-only delay; remove when switching to the API so loading.tsx is visible.
function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Local date in YYYY-MM-DD format (not toISOString, which uses UTC and can shift the day).
function getToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getTasks(): Promise<Task[]> {
  await delay();
  return mockTasks;
}

export async function createTask(input: TaskInput): Promise<Task> {
  await delay();
  const newTask: Task = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...input,
  };
  mockTasks.push(newTask);
  return newTask;
}

export async function registerUser(): Promise<User> {
  await delay(400);
  return mockUser;
}

export async function loginUser(): Promise<User> {
  await delay(400);
  return mockUser;
}

export async function updateTask(id: string, input: TaskInput): Promise<Task | null> {
  await delay();
  const existingTask = mockTasks.find((task) => task.id === id);
  if (!existingTask) return null;

  const updatedTask: Task = {
    ...existingTask,
    ...input,
    updatedAt: new Date().toISOString(),
  };
  const taskIndex = mockTasks.findIndex((task) => task.id === id);
  mockTasks[taskIndex] = updatedTask;
  return updatedTask;
}

export async function getTaskById(id: string): Promise<Task | null> {
  await delay();
  return mockTasks.find((task) => task.id === id) ?? null;
}

export async function getTaskStats(): Promise<TaskStats> {
  await delay();
  const today = getToday();

  return {
    total: mockTasks.length,
    completed: mockTasks.filter((task) => task.status === 'done').length,
    active: mockTasks.filter((task) => task.status === 'todo' || task.status === 'in_progress')
      .length,
    overdue: mockTasks.filter(
      (task) => task.status !== 'done' && task.dueDate !== null && task.dueDate < today,
    ).length,
  };
}

export async function getCurrentUser(): Promise<User> {
  await delay();
  return mockUser;
}

export async function getTasksPage(query: TaskListQuery): Promise<TaskPageResult> {
  await delay();

  const normalizedQuery = query.q.toLowerCase();

  const filtered = mockTasks.filter((task) => {
    if (query.status && task.status !== query.status) return false;
    if (query.priority && task.priority !== query.priority) return false;

    const text = `${task.title} ${task.description ?? ''}`.toLowerCase();
    return text.includes(normalizedQuery);
  });

  const priorityOrder: Record<TaskPriority, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  const sorted = [...filtered].sort((a, b) => {
    let order = 0;

    switch (query.sort) {
      case 'newest':
        order = b.createdAt.localeCompare(a.createdAt);
        break;
      case 'dueDate':
        order =
          a.dueDate === null
            ? b.dueDate === null
              ? 0
              : 1
            : b.dueDate === null
              ? -1
              : a.dueDate.localeCompare(b.dueDate);
        break;
      case 'priority':
        order = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'title':
        order = a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
        break;
    }

    return order || a.id.localeCompare(b.id);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * PAGE_SIZE;

  return {
    items: sorted.slice(start, start + PAGE_SIZE),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages,
  };
}
