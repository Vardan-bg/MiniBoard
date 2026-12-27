import { Suspense } from 'react';

export default function TaskPage(props: PageProps<'/tasks/[id]'>) {
  return (
    <Suspense fallback={<p role="status">Loading task…</p>}>
      <TaskDetails pageProps={props} />
    </Suspense>
  );
}

async function TaskDetails({ pageProps }: { pageProps: PageProps<'/tasks/[id]'> }) {
  const { id } = await pageProps.params;
  return <div>{id}</div>;
}
