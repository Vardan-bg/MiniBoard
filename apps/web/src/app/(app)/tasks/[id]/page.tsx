import { Suspense } from 'react';

export default function TaskPage(props: PageProps<'/tasks/[id]'>) {
  return (
    <Suspense
      fallback={
        <div role="status" className="space-y-4">
          <span className="sr-only">Loading task…</span>
          <div
            aria-hidden="true"
            className="h-8 w-48 rounded-lg bg-muted motion-safe:animate-pulse"
          />
          <div aria-hidden="true" className="h-16 rounded-lg bg-muted motion-safe:animate-pulse" />
        </div>
      }
    >
      <TaskDetails pageProps={props} />
    </Suspense>
  );
}

async function TaskDetails({ pageProps }: { pageProps: PageProps<'/tasks/[id]'> }) {
  const { id } = await pageProps.params;
  return <h1>Task {id}</h1>;
}
