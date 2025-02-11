import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { useNewsletter } from '@/hooks/useMisc';
import Spinner from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export default function NewsletterForm({ className, tone = 'light' }) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const mutation = useNewsletter();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    mutation.mutate(
      { email: email.trim() },
      {
        onSuccess: () => {
          setDone(true);
          setEmail('');
        },
      }
    );
  };

  if (done) {
    return (
      <div
        className={cn(
          'flex flex-wrap items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm',
          tone === 'dark'
            ? 'border-white/15 bg-white/5 text-white/80'
            : 'border-success/20 bg-success/5 text-success',
          className
        )}
        role="status"
      >
        <CheckCircle2 className="h-4 w-4" />
        You are on the list. Watch your inbox for a welcome note.
        <button
          type="button"
          onClick={() => setDone(false)}
          className={cn(
            'text-xs underline underline-offset-4',
            tone === 'dark' ? 'text-white/50' : 'text-ink-muted'
          )}
        >
          Add another email
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex w-full max-w-xl flex-col gap-2 rounded-2xl border p-1.5 sm:flex-row sm:items-center sm:rounded-full',
        tone === 'dark' ? 'border-white/15 bg-white/10' : 'border-ink/10 bg-white shadow-sm',
        className
      )}
    >
      <div className="flex flex-1 items-center gap-2 px-3">
        <Mail className={cn('h-4 w-4 shrink-0', tone === 'dark' ? 'text-white/50' : 'text-ink-muted')} />
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className={cn(
            'h-10 w-full bg-transparent text-sm outline-none',
            tone === 'dark'
              ? 'text-white placeholder:text-white/40'
              : 'text-ink placeholder:text-ink-muted/60'
          )}
        />
      </div>
      <Button type="submit" variant="primary" size="sm" disabled={mutation.isPending} className="h-10 shrink-0 px-5 sm:px-6">
        {mutation.isPending ? <Spinner className="h-4 w-4" /> : 'Subscribe'}
      </Button>
    </form>
  );
}
