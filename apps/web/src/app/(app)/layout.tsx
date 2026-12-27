import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import AppNav from '@/components/app-nav';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="px-4 py-4 md:px-6 md:py-8">
          <Link
            href="/tasks"
            className="text-xl font-bold tracking-tight text-slate-950 dark:text-white focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            MiniBoard
          </Link>

          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="mt-4 h-10 rounded-lg bg-slate-100 dark:bg-slate-900 md:h-32"
              />
            }
          >
            <AppNav />
          </Suspense>
        </div>
      </header>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-10">{children}</main>
    </div>
  );
}
