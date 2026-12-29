'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

function getParentHref(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 1) {
    return `/${segments.slice(0, -1).join('/')}`;
  }
  return '/tasks';
}

export default function AppNotFound() {
  const router = useRouter();
  const pathname = usePathname();
  const parentHref = getParentHref(pathname);

  function handleBack(event: MouseEvent<HTMLAnchorElement>) {
    const hasInAppHistory =
      window.history.length > 1 && document.referrer.startsWith(window.location.origin);

    if (hasInAppHistory) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <section aria-labelledby="app-not-found-heading" className="py-8">
      <h1 id="app-not-found-heading" className="text-2xl font-semibold">
        Page not found
      </h1>
      <p className="mt-3 text-muted-foreground">
        This page does not exist or may have been removed.
      </p>
      <Link
        href={parentHref}
        onClick={handleBack}
        className="mt-6 inline-flex min-h-10 items-center rounded-lg border border-border bg-surface px-4 font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Go back
      </Link>
    </section>
  );
}
