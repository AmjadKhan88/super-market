import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { buttonClasses } from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink/15 bg-white/60 px-6 py-16 text-center',
        className
      )}
    >
      {Icon ? (
        <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-paper-100 text-ink-muted">
          <Icon className="h-7 w-7" strokeWidth={1.5} />
        </span>
      ) : null}
      <h3 className="heading-md text-xl">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">{description}</p> : null}
      {actionLabel && actionTo ? (
        <Link to={actionTo} className={buttonClasses({ className: 'mt-7' })}>
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className={buttonClasses({ className: 'mt-7' })}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
