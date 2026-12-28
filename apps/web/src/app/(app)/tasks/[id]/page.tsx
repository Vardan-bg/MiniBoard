import { Suspense } from 'react';

import { getTaskById } from '@/lib/mock/repository';
import TaskDetails from './_components/task-details';
import TaskDetailsSkeleton from './_components/task-details-skeleton';

export default function TaskPage(props: PageProps<'/tasks/[id]'>) {
  const taskPromise = props.params.then(({ id }) => getTaskById(id));

  return (
    <Suspense fallback={<TaskDetailsSkeleton />}>
      <TaskDetails taskPromise={taskPromise} />
    </Suspense>
  );
}
