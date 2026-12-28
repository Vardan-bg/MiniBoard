import Link from 'next/link';

import type { TaskListQuery } from '@/lib/tasks/list-params';

interface TaskPaginationProps {
  query: TaskListQuery;
  page: number;
  totalPages: number;
}

function buildPageHref(query: TaskListQuery, page: number): string {
  const params = new URLSearchParams();

  if (query.q) params.set('q', query.q);
  if (query.status) params.set('status', query.status);
  if (query.priority) params.set('priority', query.priority);
  params.set('sort', query.sort);
  params.set('page', String(page));

  return `/tasks?${params.toString()}`;
}

const baseButtonClass =
  'inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
const linkClass = `${baseButtonClass} border-border bg-surface text-foreground hover:bg-muted`;
const currentClass = `${baseButtonClass} border-primary bg-muted font-semibold text-foreground`;
const disabledClass = `${baseButtonClass} cursor-not-allowed border-border bg-muted text-muted-foreground opacity-60`;

export function TaskPagination({ query, page, totalPages }: TaskPaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-2">
      {page <= 1 ? (
        <span aria-disabled="true" className={disabledClass}>
          Previous
        </span>
      ) : (
        <Link href={buildPageHref(query, page - 1)} rel="prev" className={linkClass}>
          Previous
        </Link>
      )}

      {pages.map((pageNumber) =>
        pageNumber === page ? (
          <span key={pageNumber} aria-current="page" className={currentClass}>
            {pageNumber}
          </span>
        ) : (
          <Link key={pageNumber} href={buildPageHref(query, pageNumber)} className={linkClass}>
            {pageNumber}
          </Link>
        ),
      )}

      {page >= totalPages ? (
        <span aria-disabled="true" className={disabledClass}>
          Next
        </span>
      ) : (
        <Link href={buildPageHref(query, page + 1)} rel="next" className={linkClass}>
          Next
        </Link>
      )}
    </nav>
  );
}
