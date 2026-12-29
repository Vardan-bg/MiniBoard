import { Suspense } from 'react';
import { notFound } from 'next/navigation';

import { updateTaskAction } from '@/lib/mock/actions';
import { getTaskById } from '@/lib/mock/repository';
import type { TaskInput } from '@/lib/mock/type';
import TaskDetailsSkeleton from '../_components/task-details-skeleton';
import { TaskForm } from '../../_components/task-form';

export default function EditTaskPage(props: PageProps<'/tasks/[id]/edit'>) {
  return (
    <Suspense fallback={<TaskDetailsSkeleton />}>
      <EditTaskContent params={props.params} />
    </Suspense>
  );
}

async function EditTaskContent({ params }: { params: PageProps<'/tasks/[id]/edit'>['params'] }) {
  const { id } = await params;
  const task = await getTaskById(id);

  if (task === null) {
    notFound();
  }

  const initialValues: TaskInput = {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
  };
  const updateTaskWithId = updateTaskAction.bind(null, id);

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">Edit task</h1>
      </header>
      <TaskForm
        mode="edit"
        initialValues={initialValues}
        action={updateTaskWithId}
        cancelHref={`/tasks/${id}`}
      />
    </>
  );
}
