import Link from 'next/link';

import { formatDate } from '@/lib/format';
import { getTasksPage } from '@/lib/mock/repository';
import { parseTaskListParams } from '@/lib/tasks/list-params';
import { TaskFilters } from './task-filters';
import { TaskPagination } from './task-pagination';

interface TaskListProps {
  searchParams: PageProps<'/tasks'>['searchParams'];
}

export default async function TaskList({ searchParams }: TaskListProps) {
  const [query, rawSearchParams] = await Promise.all([
    parseTaskListParams(searchParams),
    searchParams,
  ]);
  const { items, total, page, pageSize, totalPages } = await getTasksPage(query);

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const searchKey = JSON.stringify(rawSearchParams);
  const hasUrlParams = Object.keys(rawSearchParams).length > 0;

  return (
    <div>
      <TaskFilters key={searchKey} query={query} hasUrlParams={hasUrlParams} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p>{total === 0 ? 'Showing 0 of 0' : `Showing ${start}–${end} of ${total}`}</p>
        <p>
          Page {page} of {totalPages}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-lg border border-border bg-surface p-8 text-center">
          <p className="text-muted-foreground">No tasks match your filters</p>
          <Link
            href="/tasks"
            className="mt-4 inline-block font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Reset filters
          </Link>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-surface">
          {items.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <Link
                  href={`/tasks/${task.id}`}
                  className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {task.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  Status: {task.status} · Priority: {task.priority} · Due:{' '}
                  {formatDate(task.dueDate) ?? 'No due date'}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <TaskPagination query={query} page={page} totalPages={totalPages} />
    </div>
  );
}
