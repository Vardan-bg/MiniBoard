export function TaskListSkeleton() {
  return (
    <div role="status" className="mt-6 space-y-3">
      <span className="sr-only">Loading tasks…</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="h-16 rounded-lg bg-muted motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
