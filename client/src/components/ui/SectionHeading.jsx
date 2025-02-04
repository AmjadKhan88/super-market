import { cn } from '@/utils/cn';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className,
}) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        centered && 'sm:flex-col sm:items-center sm:text-center',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 className="heading-lg text-balance">{title}</h2>
        {description ? (
          <p className="mt-3 max-w-xl text-sm leading-6 text-ink-muted sm:text-[15px]">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
