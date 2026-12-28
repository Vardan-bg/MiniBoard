import { Suspense } from 'react';

import { getTasks } from '@/lib/mock/repository';
import TaskList from './_components/task-list';
import { TaskListSkeleton } from './_components/task-list-skeleton';

export default function TasksPage() {
  const tasksPromise = getTasks();

  return (
    <>
      <h1 className="text-2xl font-semibold">Tasks</h1>
      <Suspense fallback={<TaskListSkeleton />}>
        <TaskList tasksPromise={tasksPromise} />
      </Suspense>
    </>
  );
}
