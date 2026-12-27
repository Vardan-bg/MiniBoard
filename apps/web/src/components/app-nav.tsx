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
              'min-w-0 whitespace-nowrap rounded-lg border-2 px-1.5 py-2 text-center text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:px-2 md:text-left md:text-sm',
              isActive
                ? 'border-primary bg-muted font-semibold text-foreground shadow-sm'
                : 'border-transparent font-medium text-muted-foreground hover:border-border hover:bg-muted',
            ].join(' ')}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
