import Form from 'next/form';
import Link from 'next/link';

import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from '@/lib/mock/type';
import type { TaskListQuery, TaskSort } from '@/lib/tasks/list-params';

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

const SORT_OPTIONS: { value: TaskSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title (A–Z)' },
];

const fieldClass =
  'min-h-10 rounded-lg border border-border bg-surface px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm';
const fieldGroupClass = 'flex flex-col gap-1 text-sm font-medium text-foreground';
const resetClass =
  'inline-flex min-h-10 items-center px-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

interface TaskFiltersProps {
  query: TaskListQuery;
  hasUrlParams: boolean;
}

export function TaskFilters({ query, hasUrlParams }: TaskFiltersProps) {
  return (
    <div
      role="search"
      aria-label="Task filters"
      className="mt-6 grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end"
    >
      <Form id="task-filters" action="/tasks" className="contents">
        <div className={fieldGroupClass}>
          <label htmlFor="tasks-q">Search</label>
          <input
            id="tasks-q"
            type="search"
            name="q"
            defaultValue={query.q}
            placeholder="Title or description"
            className={fieldClass}
          />
        </div>

        <div className={fieldGroupClass}>
          <label htmlFor="tasks-status">Status</label>
          <select
            id="tasks-status"
            name="status"
            defaultValue={query.status ?? ''}
            className={fieldClass}
          >
            <option value="">All statuses</option>
            {TASK_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        <div className={fieldGroupClass}>
          <label htmlFor="tasks-priority">Priority</label>
          <select
            id="tasks-priority"
            name="priority"
            defaultValue={query.priority ?? ''}
            className={fieldClass}
          >
            <option value="">All priorities</option>
            {TASK_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        <div className={fieldGroupClass}>
          <label htmlFor="tasks-sort">Sort</label>
          <select id="tasks-sort" name="sort" defaultValue={query.sort} className={fieldClass}>
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </Form>

      <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-1">
        <button
          type="submit"
          form="task-filters"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Apply
        </button>
        {hasUrlParams ? (
          <Link href="/tasks" className={resetClass}>
            Reset
          </Link>
        ) : (
          <button type="reset" form="task-filters" className={resetClass}>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
