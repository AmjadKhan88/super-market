import { cn } from '@/utils/cn';

export default function ProductCardSkeleton({ className }) {
  return (
    <div className={cn('animate-pulse', className)}>
      <div className="aspect-[3/4] w-full rounded-2xl bg-paper-200" />
      <div className="mt-3 h-3 w-1/3 rounded bg-paper-200" />
      <div className="mt-2 h-4 w-4/5 rounded bg-paper-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-paper-200" />
    </div>
  );
}
