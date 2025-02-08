import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs = [],
  children,
  className,
}) {
  return (
    <div className={cn('border-b border-ink/10 bg-white/40', className)}>
      <div className="container-page py-9 sm:py-12">
        {breadcrumbs.length > 0 ? (
          <nav
            className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted"
            aria-label="Breadcrumb"
          >
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                {index > 0 ? <ChevronRight className="h-3 w-3 text-ink/30" /> : null}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition hover:text-ink">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-ink">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {eyebrow ? <p className="eyebrow mb-2.5">{eyebrow}</p> : null}
            <h1 className="heading-lg text-balance">{title}</h1>
            {description ? (
              <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-[15px]">{description}</p>
            ) : null}
          </div>
          {children ? <div className="shrink-0">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}
