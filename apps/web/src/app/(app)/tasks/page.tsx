import { Suspense } from 'react';

import TaskList from './_components/task-list';
import { TaskListSkeleton } from './_components/task-list-skeleton';

export default function TasksPage({ searchParams }: PageProps<'/tasks'>) {
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">Tasks</h1>
      </header>
      <Suspense fallback={<TaskListSkeleton />}>
        <TaskList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
