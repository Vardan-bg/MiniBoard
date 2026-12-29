import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <h1 className="text-3xl font-bold text-foreground">Page not found</h1>
      <p className="mt-3 text-muted-foreground">This page could not be found.</p>
      <Link
        href="/tasks"
        className="mt-6 inline-flex min-h-10 items-center rounded-lg border border-border bg-surface px-4 font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Back to tasks
      </Link>
    </main>
  );
}
