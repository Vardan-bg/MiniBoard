import { Suspense } from 'react';

import { getTaskStats } from '@/lib/mock/repository';
import StatsCards from './_components/stats-cards';
import { StatsCardsSkeleton } from './_components/stats-cards-skeleton';

export default function StatsPage() {
  const taskStatsPromise = getTaskStats();

  return (
    <>
      <header className="mb-8">
        <p className="text-sm font-semibold text-primary">Overview</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Stats</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          A quick overview of your tasks and progress.
        </p>
      </header>

      <Suspense fallback={<StatsCardsSkeleton />}>
        <StatsCards taskStatsPromise={taskStatsPromise} />
      </Suspense>
    </>
  );
}
