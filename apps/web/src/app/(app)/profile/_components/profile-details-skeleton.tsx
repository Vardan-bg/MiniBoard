export default function ProfileDetailsSkeleton() {
  return (
    <div
      role="status"
      className="max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <span className="sr-only">Loading profile…</span>
      <div aria-hidden="true" className="h-6 w-40 rounded bg-muted motion-safe:animate-pulse" />
      <div className="mt-6 space-y-5">
        <div aria-hidden="true" className="h-12 rounded bg-muted motion-safe:animate-pulse" />
        <div aria-hidden="true" className="h-12 rounded bg-muted motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
