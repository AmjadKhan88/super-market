import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Rating({ value = 0, count, size = 'sm', className, showValue = true }) {
  const rounded = Math.round(Number(value) * 2) / 2;
  const dimensions = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex items-center gap-0.5" aria-label={`Rated ${value} out of 5`}>
        {Array.from({ length: 5 }).map((_, index) => {
          const filled = rounded >= index + 1;
          const half = !filled && rounded > index && rounded < index + 1;
          return (
            <span key={index} className="relative inline-flex">
              <Star className={cn(dimensions, 'text-ink/15')} fill="currentColor" strokeWidth={0} />
              {(filled || half) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: filled ? '100%' : '50%' }}
                >
                  <Star
                    className={cn(dimensions, 'text-accent-dark')}
                    fill="currentColor"
                    strokeWidth={0}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showValue ? (
        <span className="text-xs font-medium text-ink-muted">
          {Number(value).toFixed(1)}
          {count !== undefined ? ` (${count})` : ''}
        </span>
      ) : null}
    </div>
  );
}
