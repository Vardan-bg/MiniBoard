import { Suspense } from 'react';
import Link from 'next/link';

import TaskList from './_components/task-list';
import { TaskListSkeleton } from './_components/task-list-skeleton';

export default function TasksPage({ searchParams }: PageProps<'/tasks'>) {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <Link
          href="/tasks/new"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          New task
        </Link>
      </header>
      <Suspense fallback={<TaskListSkeleton />}>
        <TaskList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
