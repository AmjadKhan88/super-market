import { Minus, Plus } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function QuantityStepper({
  value,
  onChange,
  max = 99,
  min = 1,
  size = 'md',
  className,
}) {
  const buttonSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <div className={cn('inline-flex items-center rounded-full border border-ink/15 bg-white', className)}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={cn(
          buttonSize,
          'flex items-center justify-center rounded-full text-ink transition hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40'
        )}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className={cn(
          'min-w-8 text-center text-sm font-semibold tabular-nums',
          size === 'sm' ? 'text-xs' : ''
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          buttonSize,
          'flex items-center justify-center rounded-full text-ink transition hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40'
        )}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
