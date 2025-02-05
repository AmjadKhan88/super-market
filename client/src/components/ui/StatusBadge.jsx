import { cn } from '@/utils/cn';
import { orderStatusConfig } from '@/utils/format';

export default function StatusBadge({ status, className }) {
  const config = orderStatusConfig(status);
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
