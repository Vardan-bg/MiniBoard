export default function Loading() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading page…</span>
      <div aria-hidden="true" className="h-8 w-48 rounded-lg bg-muted motion-safe:animate-pulse" />
      <div aria-hidden="true" className="h-24 rounded-lg bg-muted motion-safe:animate-pulse" />
      <div aria-hidden="true" className="h-16 rounded-lg bg-muted motion-safe:animate-pulse" />
    </div>
  );
}
