import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import AppNav from '@/components/app-nav';
import ThemeToggle from '@/components/theme-toggle';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-border focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
      >
        Skip to main content
      </a>

      <header className="border-b border-border bg-surface md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="px-4 py-4 md:px-6 md:py-8">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/tasks"
              className="text-xl font-bold tracking-tight text-foreground focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-2"
            >
              MiniBoard
            </Link>
            <ThemeToggle />
          </div>

          <Suspense
            fallback={
              <div role="status" className="mt-4">
                <span className="sr-only">Loading navigation…</span>
                <div
                  aria-hidden="true"
                  className="h-10 rounded-lg bg-muted motion-safe:animate-pulse md:h-32"
                />
              </div>
            }
          >
            <AppNav />
          </Suspense>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:px-8 md:py-10"
      >
        {children}
      </main>
    </div>
  );
}
