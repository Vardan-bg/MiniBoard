import type { TaskStats } from '@/lib/mock/type';

interface TaskStatsProps {
  taskStatsPromise: Promise<TaskStats>;
}

export default async function StatsCards({ taskStatsPromise }: TaskStatsProps) {
  const stats = await taskStatsPromise;

  const cards = [
    { label: 'Total tasks', value: stats.total, detail: 'All tasks in your list' },
    { label: 'Completed', value: stats.completed, detail: 'Tasks marked as done' },
    { label: 'Active', value: stats.active, detail: 'Open tasks' },
    { label: 'Overdue', value: stats.overdue, detail: 'Unfinished past-due tasks' },
  ];

  return (
    <section aria-labelledby="task-stats-heading">
      <h2 id="task-stats-heading" className="mb-4 text-lg font-semibold text-foreground">
        Task overview
      </h2>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, detail }) => (
          <div key={label} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-3">
              <span className="block text-3xl font-semibold tabular-nums text-foreground">
                {value}
              </span>
              <span className="mt-2 block text-sm text-muted-foreground">{detail}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
