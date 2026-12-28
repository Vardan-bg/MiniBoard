export function StatsCardsSkeleton() {
  return (
    <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <span className="sr-only">Loading stats…</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-2xl border border-border bg-surface p-5"
        >
          <div className="h-4 w-24 rounded bg-muted motion-safe:animate-pulse" />
          <div className="mt-5 h-8 w-16 rounded bg-muted motion-safe:animate-pulse" />
          <div className="mt-4 h-3 w-32 rounded bg-muted motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
}
