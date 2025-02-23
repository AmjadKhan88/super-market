import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, MailCheck } from 'lucide-react';
import AuthShell from '@/components/auth/AuthShell';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useForgotPassword } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

export default function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Forgot Password — Dine Market';
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (forgotPassword.isPending) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }

    setError('');
    forgotPassword.mutate(
      { email: email.trim() },
      { onSuccess: () => setSent(true) }
    );
  };

  return (
    <AuthShell>
      {sent ? (
        <div className="animate-fade-up text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <MailCheck className="h-8 w-8" />
          </span>
          <p className="eyebrow mt-6">Check your inbox</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em]">Reset link sent</h1>
          <p className="mt-3 text-sm leading-6 text-ink-muted">
            If an account exists for <strong className="text-ink">{email}</strong>, you will receive a
            secure password reset link shortly. The link expires in one hour.
          </p>
          <p className="mt-3 rounded-xl bg-paper-100 px-4 py-3 text-xs leading-5 text-ink-muted">
            In local development, the email is saved to{' '}
            <code className="rounded bg-white px-1 py-0.5 text-[11px]">server/tmp/mail-previews</code>{' '}
            instead of being sent. Open the latest preview to find your reset link.
          </p>

          <div className="mt-7 grid gap-2">
            <Link to="/login" className={buttonClasses({ size: 'lg', className: 'w-full' })}>
              Back to sign in <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setEmail('');
              }}
              className="text-xs font-semibold text-ink-muted underline underline-offset-4 transition hover:text-ink"
            >
              Try a different email
            </button>
          </div>
        </div>
      ) : (
        <div className="animate-fade-up">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>

          <p className="eyebrow mt-6">Account recovery</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
            Forgot your password?
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            Enter the email linked to your account and we will send you a secure reset link.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label htmlFor="forgotEmail" className="field-label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="forgotEmail"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError('');
                  }}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(error)}
                  className={cn('input pl-11', error && 'border-danger/60 focus:border-danger')}
                />
              </div>
              {error ? <p className="mt-1.5 text-xs font-medium text-danger">{error}</p> : null}
            </div>

            <button
              type="submit"
              disabled={forgotPassword.isPending}
              className={buttonClasses({ size: 'lg', className: 'w-full' })}
            >
              {forgotPassword.isPending ? (
                <>
                  <Spinner className="h-4 w-4" /> Sending link…
                </>
              ) : (
                <>
                  Send reset link <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-ink underline underline-offset-4">
              Sign in
            </Link>
          </p>

          <p className="mt-6 text-center text-[11px] leading-5 text-ink-muted">
            For security, we never reveal whether an email is registered. If you do not see the email,
            check your spam folder or contact support.
          </p>
        </div>
      )}
    </AuthShell>
  );
}
