import Spinner from './Spinner';

export default function PageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-4">
      <Spinner className="h-7 w-7 text-accent-dark" />
      <p className="text-sm text-ink-muted">{label}…</p>
    </div>
  );
}
