'use server';

import { revalidatePath } from 'next/cache';
import { notFound, redirect } from 'next/navigation';

import type { LoginState, RegisterState, TaskFormState } from '@/lib/forms/state';
import { MOCK_LOGIN_EMAIL, MOCK_LOGIN_PASSWORD } from './credentials';
import { createTask, loginUser, registerUser, updateTask } from './repository';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from './type';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUE_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_TITLE_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 1000;

function revalidateTaskViews() {
  // With `type`, revalidatePath expects the route path inside app, including route groups.
  revalidatePath('/(app)/tasks', 'layout');
  // Task mutations also change the stats cards.
  revalidatePath('/stats');
}

function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}

function isTaskPriority(value: string): value is TaskPriority {
  return TASK_PRIORITIES.some((priority) => priority === value);
}

function isValidDueDate(value: string): boolean {
  if (!DUE_DATE_PATTERN.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseTaskForm(formData: FormData): {
  values: TaskInput;
  fieldErrors: TaskFormState['fieldErrors'];
} {
  const title = String(formData.get('title') ?? '').trim();
  const descriptionValue = String(formData.get('description') ?? '').trim();
  const statusValue = String(formData.get('status') ?? '');
  const priorityValue = String(formData.get('priority') ?? '');
  const dueDateValue = String(formData.get('dueDate') ?? '').trim();

  const fieldErrors: TaskFormState['fieldErrors'] = {};

  if (!title) {
    fieldErrors.title = 'Title is required';
  } else if (title.length > MAX_TITLE_LENGTH) {
    fieldErrors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer`;
  }

  if (descriptionValue.length > MAX_DESCRIPTION_LENGTH) {
    fieldErrors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer`;
  }

  const status = isTaskStatus(statusValue) ? statusValue : 'todo';
  if (!isTaskStatus(statusValue)) {
    fieldErrors.status = 'Select a valid status';
  }

  const priority = isTaskPriority(priorityValue) ? priorityValue : 'medium';
  if (!isTaskPriority(priorityValue)) {
    fieldErrors.priority = 'Select a valid priority';
  }

  let dueDate: string | null = null;
  if (dueDateValue) {
    if (isValidDueDate(dueDateValue)) {
      dueDate = dueDateValue;
    } else {
      fieldErrors.dueDate = 'Enter a valid due date';
    }
  }

  return {
    values: {
      title,
      description: descriptionValue ? descriptionValue : null,
      status,
      priority,
      dueDate,
    },
    fieldErrors,
  };
}

export async function loginAction(prevState: LoginState, formData: FormData): Promise<LoginState> {
  await loginUser();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  const fieldErrors: LoginState['fieldErrors'] = {};

  if (!email) {
    fieldErrors.email = 'Email is required';
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Enter a valid email address';
  }

  if (!password) {
    fieldErrors.password = 'Password is required';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      error: null,
      fieldErrors,
      values: { email },
    };
  }

  const isEmailValid = email.toLowerCase() === MOCK_LOGIN_EMAIL.toLowerCase();
  const isPasswordValid = password === MOCK_LOGIN_PASSWORD;

  if (!isEmailValid || !isPasswordValid) {
    return {
      error: 'Invalid email or password',
      fieldErrors: {},
      values: { email },
    };
  }

  redirect('/tasks');
}

export async function registerAction(
  prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  await registerUser();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');

  const fieldErrors: RegisterState['fieldErrors'] = {};

  if (!email) {
    fieldErrors.email = 'Email is required';
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Enter a valid email address';
  } else if (email.toLowerCase() === MOCK_LOGIN_EMAIL.toLowerCase()) {
    fieldErrors.email = 'Email is already registered';
  }

  if (!password) {
    fieldErrors.password = 'Password is required';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.password = 'Password must be at least 8 characters';
  }

  if (!confirmPassword) {
    fieldErrors.confirmPassword = 'Confirm your password';
  } else if (password !== confirmPassword) {
    fieldErrors.confirmPassword = 'Passwords do not match';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      error: null,
      fieldErrors,
      values: { email },
    };
  }

  redirect('/login');
}

export async function createTaskAction(
  prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { values, fieldErrors } = parseTaskForm(formData);

  if (Object.keys(fieldErrors).length > 0) {
    return { error: null, fieldErrors, values };
  }

  await createTask(values);
  revalidateTaskViews();
  redirect('/tasks');
}

export async function updateTaskAction(
  id: string,
  prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { values, fieldErrors } = parseTaskForm(formData);

  if (Object.keys(fieldErrors).length > 0) {
    return { error: null, fieldErrors, values };
  }

  const updatedTask = await updateTask(id, values);

  if (updatedTask === null) {
    notFound();
  }

  revalidateTaskViews();
  redirect(`/tasks/${id}`);
}
