import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import AuthShell from '@/components/auth/AuthShell';
import PasswordInput from '@/components/auth/PasswordInput';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useLogin } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

const demoAccounts = [
  { label: 'Customer', email: 'customer@dinemarket.com', password: 'Customer@123' },
  { label: 'Admin', email: 'admin@dinemarket.com', password: 'Admin@123' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ''}` : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = 'Sign In — Dine Market';
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (login.isPending) return;

    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address';
    if (!password) next.password = 'Enter your password';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    login.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (response) => {
          const fallback = response.data.user?.role === 'admin' ? '/admin' : '/';
          navigate(redirectTo || fallback, { replace: true });
        },
      }
    );
  };

  const useDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
  };

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
          Sign in to your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {from?.pathname === '/checkout'
            ? 'Sign in to finish checkout. Your bag is saved right where you left it.'
            : 'Track orders, save your details and check out faster.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="loginEmail" className="field-label">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="loginEmail"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((current) => ({ ...current, email: undefined }));
                }}
                placeholder="you@example.com"
                className={cn('input pl-11', errors.email && 'border-danger/60 focus:border-danger')}
                aria-invalid={Boolean(errors.email)}
              />
            </div>
            {errors.email ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.email}</p> : null}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="loginPassword" className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-ink-muted underline underline-offset-4 transition hover:text-ink"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <PasswordInput
                id="loginPassword"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({ ...current, password: undefined }));
                }}
                autoComplete="current-password"
                error={errors.password}
                className="pl-11"
              />
            </div>
            {errors.password ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.password}</p> : null}
          </div>

          <button
            type="submit"
            disabled={login.isPending}
            className={buttonClasses({ size: 'lg', className: 'w-full' })}
          >
            {login.isPending ? (
              <>
                <Spinner className="h-4 w-4" /> Signing in…
              </>
            ) : (
              <>
                Sign in <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          New to Dine Market?{' '}
          <Link to="/register" state={{ from }} className="font-semibold text-ink underline underline-offset-4">
            Create an account
          </Link>
        </p>

        <div className="mt-7 rounded-2xl border border-dashed border-ink/15 bg-white/60 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            Demo accounts
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {demoAccounts.map((account) => (
              <button
                key={account.label}
                type="button"
                onClick={() => useDemo(account)}
                className="rounded-xl border border-ink/10 bg-white px-3 py-2.5 text-left transition hover:border-ink/40 hover:shadow-sm"
              >
                <p className="text-xs font-semibold">{account.label}</p>
                <p className="mt-0.5 truncate text-[10px] text-ink-muted">{account.email}</p>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[10px] leading-4 text-ink-muted">
            Tap a card to fill the form. Passwords: <strong>Customer@123</strong> · <strong>Admin@123</strong>
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] leading-5 text-ink-muted">
          By signing in you agree to our{' '}
          <Link to="/terms" className="underline underline-offset-2 hover:text-ink">
            terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-ink">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}
