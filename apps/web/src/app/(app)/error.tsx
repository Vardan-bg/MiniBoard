'use client';

import { useEffect } from 'react';

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role="alert"
      aria-labelledby="error-heading"
      className="flex min-h-64 flex-col items-center justify-center px-4 py-12 text-center"
    >
      <h1 id="error-heading" className="text-2xl font-bold text-foreground">
        Something went wrong
      </h1>
      <p className="mt-3 text-muted-foreground">An unexpected error occurred. Please try again.</p>
      <button
        type="button"
        onClick={retry}
        className="mt-6 inline-flex min-h-10 items-center rounded-lg border border-border bg-surface px-4 font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Try again
      </button>
    </section>
  );
}
