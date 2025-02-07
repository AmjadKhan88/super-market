import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export default function Logo({ inverted = false, className, onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn('group inline-flex items-center gap-2.5', className)}
      aria-label="Dine Market home"
    >
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-full font-display text-base font-bold transition-transform duration-300 group-hover:rotate-6',
          inverted ? 'bg-white text-ink' : 'bg-ink text-white'
        )}
      >
        D
      </span>
      <span
        className={cn(
          'whitespace-nowrap font-display text-[17px] font-bold uppercase tracking-[0.16em]',
          inverted ? 'text-white' : 'text-ink'
        )}
      >
        Dine<span className="text-accent"> Market</span>
      </span>
    </Link>
  );
}
