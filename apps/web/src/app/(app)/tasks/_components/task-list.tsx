import Link from 'next/link';

import type { Task } from '@/lib/mock/type';
import { formatDate } from '@/lib/format';

interface TaskListProps {
  tasksPromise: Promise<Task[]>;
}

export default async function TaskList({ tasksPromise }: TaskListProps) {
  const tasks = await tasksPromise;

  if (tasks.length === 0) {
    return <p className="mt-4 text-muted-foreground">No tasks yet.</p>;
  }

  return (
    <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-surface">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <Link
              href={`/tasks/${task.id}`}
              className="font-medium text-primary underline-offset-4 hover:underline"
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
  );
}
