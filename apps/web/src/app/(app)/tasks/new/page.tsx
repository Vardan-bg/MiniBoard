import { emptyTaskInput } from '@/lib/forms/state';
import { createTaskAction } from '@/lib/mock/actions';
import { TaskForm } from '../_components/task-form';

export default function NewTaskPage() {
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">New task</h1>
      </header>
      <TaskForm
        mode="create"
        initialValues={emptyTaskInput}
        action={createTaskAction}
        cancelHref="/tasks"
      />
    </>
  );
}
