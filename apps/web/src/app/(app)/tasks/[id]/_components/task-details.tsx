import Link from 'next/link';
import { notFound } from 'next/navigation';

import type { Task } from '@/lib/mock/type';
import { formatDate } from '@/lib/format';

interface TaskDetailsProps {
  taskPromise: Promise<Task | null>;
}

export default async function TaskDetails({ taskPromise }: TaskDetailsProps) {
  const task = await taskPromise;

  if (task === null) {
    notFound();
  }

  return (
    <article>
      <h1 className="text-2xl font-semibold">{task.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Status: {task.status} · Priority: {task.priority} · Due:{' '}
        {formatDate(task.dueDate) ?? 'No due date'}
      </p>
      {task.description ? (
        <p className="mt-6 whitespace-pre-line text-foreground">{task.description}</p>
      ) : null}
      <div className="mt-8 flex items-center gap-4">
        <Link
          href={`/tasks/${task.id}/edit`}
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Edit
        </Link>
        <Link
          href="/tasks"
          className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Back to tasks
        </Link>
      </div>
    </article>
  );
}
