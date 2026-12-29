'use client';

import { useActionState } from 'react';
import Link from 'next/link';

import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from '@/lib/mock/type';
import type { TaskFormState } from '@/lib/forms/state';

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Todo',
  in_progress: 'In progress',
  done: 'Done',
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const fieldClass =
  'min-h-10 rounded-lg border border-border bg-surface px-3 py-2 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm';
const groupClass = 'flex flex-col gap-1 text-sm font-medium text-foreground';

interface TaskFormProps {
  mode: 'create' | 'edit';
  initialValues: TaskInput;
  action: (prevState: TaskFormState, formData: FormData) => Promise<TaskFormState>;
  cancelHref: string;
}

export function TaskForm({ mode, initialValues, action, cancelHref }: TaskFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    error: null,
    fieldErrors: {},
    values: initialValues,
  });

  return (
    <form action={formAction} className="mt-6 max-w-2xl space-y-4" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-danger bg-danger/10 px-3 py-2 text-sm text-danger"
        >
          {state.error}
        </p>
      ) : null}

      <div className={groupClass}>
        <label htmlFor="task-title">Title</label>
        <input
          id="task-title"
          name="title"
          type="text"
          required
          maxLength={120}
          defaultValue={state.values.title}
          aria-invalid={state.fieldErrors.title ? true : undefined}
          aria-describedby={state.fieldErrors.title ? 'task-title-error' : undefined}
          className={fieldClass}
        />
        {state.fieldErrors.title ? (
          <p id="task-title-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.title}
          </p>
        ) : null}
      </div>

      <div className={groupClass}>
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          name="description"
          rows={4}
          maxLength={1000}
          defaultValue={state.values.description ?? ''}
          aria-invalid={state.fieldErrors.description ? true : undefined}
          aria-describedby={state.fieldErrors.description ? 'task-description-error' : undefined}
          className={fieldClass}
        />
        {state.fieldErrors.description ? (
          <p id="task-description-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={groupClass}>
          <label htmlFor="task-status">Status</label>
          <select
            id="task-status"
            name="status"
            defaultValue={state.values.status}
            aria-invalid={state.fieldErrors.status ? true : undefined}
            aria-describedby={state.fieldErrors.status ? 'task-status-error' : undefined}
            className={fieldClass}
          >
            {TASK_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
          {state.fieldErrors.status ? (
            <p id="task-status-error" className="text-sm font-normal text-danger">
              {state.fieldErrors.status}
            </p>
          ) : null}
        </div>

        <div className={groupClass}>
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            name="priority"
            defaultValue={state.values.priority}
            aria-invalid={state.fieldErrors.priority ? true : undefined}
            aria-describedby={state.fieldErrors.priority ? 'task-priority-error' : undefined}
            className={fieldClass}
          >
            {TASK_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
          {state.fieldErrors.priority ? (
            <p id="task-priority-error" className="text-sm font-normal text-danger">
              {state.fieldErrors.priority}
            </p>
          ) : null}
        </div>
      </div>

      <div className={groupClass}>
        <label htmlFor="task-due-date">Due date</label>
        <input
          id="task-due-date"
          name="dueDate"
          type="date"
          defaultValue={state.values.dueDate ?? ''}
          aria-invalid={state.fieldErrors.dueDate ? true : undefined}
          aria-describedby={state.fieldErrors.dueDate ? 'task-due-date-error' : undefined}
          className={fieldClass}
        />
        {state.fieldErrors.dueDate ? (
          <p id="task-due-date-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.dueDate}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? mode === 'create'
              ? 'Creating…'
              : 'Saving…'
            : mode === 'create'
              ? 'Create task'
              : 'Save changes'}
        </button>
        <Link
          href={cancelHref}
          className="inline-flex min-h-10 items-center px-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
