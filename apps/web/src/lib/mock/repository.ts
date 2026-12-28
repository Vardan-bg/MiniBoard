import { mockTasks, mockUser } from './data';
import type { Task, TaskStats, User } from './type';

const MOCK_DELAY_MS = 300;

// Задержка только для mock, убрать при переходе на API — чтобы увидеть loading.tsx.
function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Локальная дата в формате YYYY-MM-DD (не toISOString — он даёт UTC и может сдвинуть день).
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
