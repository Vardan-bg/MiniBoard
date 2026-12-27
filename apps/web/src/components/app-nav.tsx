'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/tasks', label: 'Tasks' },
  { href: '/stats', label: 'Stats' },
  { href: '/profile', label: 'Profile' },
] as const;

export default function AppNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="mt-4 grid grid-cols-3 gap-1 md:flex md:flex-col md:gap-2"
    >
      {links.map(({ href, label }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={[
              'min-w-0 whitespace-nowrap rounded-lg border-2 px-1.5 py-2 text-center text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:px-2 md:text-left md:text-sm',
              isActive
                ? 'border-blue-700 bg-blue-50 font-semibold text-slate-950 shadow-sm dark:border-blue-400 dark:bg-blue-950 dark:text-blue-100'
                : 'border-transparent font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-900',
            ].join(' ')}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
