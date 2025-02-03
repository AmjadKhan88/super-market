import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

const getPages = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
};

export default function Pagination({ page = 1, totalPages = 1, onChange, className }) {
  if (totalPages <= 1) return null;

  const pages = getPages(page, totalPages);

  return (
    <nav className={cn('flex items-center justify-center gap-1.5', className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((pageNumber, index) => {
        const previous = pages[index - 1];
        const showEllipsis = previous && pageNumber - previous > 1;
        return (
          <span key={pageNumber} className="flex items-center gap-1.5">
            {showEllipsis ? <span className="px-1 text-sm text-ink-muted">…</span> : null}
            <button
              type="button"
              onClick={() => onChange(pageNumber)}
              aria-current={pageNumber === page ? 'page' : undefined}
              className={cn(
                'h-10 min-w-10 rounded-full border px-3 text-sm font-semibold transition',
                pageNumber === page
                  ? 'border-ink bg-ink text-white'
                  : 'border-ink/15 bg-white text-ink hover:border-ink'
              )}
            >
              {pageNumber}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
