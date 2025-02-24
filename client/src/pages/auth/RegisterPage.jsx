import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Lock, Mail, UserRound } from 'lucide-react';
import AuthShell from '@/components/auth/AuthShell';
import PasswordInput from '@/components/auth/PasswordInput';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useRegister } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

const requirements = [
  { key: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { key: 'letter', label: 'Contains a letter', test: (value) => /[A-Za-z]/.test(value) },
  { key: 'number', label: 'Contains a number', test: (value) => /[0-9]/.test(value) },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const register = useRegister();
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ''}` : null;

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = 'Create Account — Dine Market';
  }, []);

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const checks = requirements.map((item) => ({
    ...item,
    passed: item.test(form.password),
  }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (register.isPending) return;

    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (!checks.every((item) => item.passed)) next.password = 'Your password does not meet the requirements';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    if (!accepted) next.accepted = 'Please accept the terms to create an account';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    register.mutate(
      {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      },
      {
        onSuccess: () => navigate(redirectTo || '/', { replace: true }),
      }
    );
  };

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <p className="eyebrow">Join the community</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {from?.pathname === '/checkout'
            ? 'Create an account to finish checkout and keep track of this order.'
            : 'Faster checkout, saved details and first access to new arrivals.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="registerName" className="field-label">
              Full name
            </label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="registerName"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={update('name')}
                placeholder="Ayesha Khan"
                aria-invalid={Boolean(errors.name)}
                className={cn('input pl-11', errors.name && 'border-danger/60 focus:border-danger')}
              />
            </div>
            {errors.name ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="registerEmail" className="field-label">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="registerEmail"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={cn('input pl-11', errors.email && 'border-danger/60 focus:border-danger')}
              />
            </div>
            {errors.email ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.email}</p> : null}
          </div>

          <div>
            <label htmlFor="registerPassword" className="field-label">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <PasswordInput
                id="registerPassword"
                value={form.password}
                onChange={update('password')}
                autoComplete="new-password"
                placeholder="Create a password"
                error={errors.password}
                className="pl-11"
              />
            </div>
            <div className="mt-2 grid gap-1 sm:grid-cols-3">
              {checks.map((check) => (
                <span
                  key={check.key}
                  className={cn(
                    'flex items-center gap-1.5 text-[11px]',
                    check.passed ? 'text-success' : 'text-ink-muted'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-3.5 w-3.5 items-center justify-center rounded-full border',
                      check.passed ? 'border-success bg-success text-white' : 'border-ink/20'
                    )}
                  >
                    {check.passed ? <Check className="h-2.5 w-2.5" /> : null}
                  </span>
                  {check.label}
                </span>
              ))}
            </div>
            {errors.password ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.password}</p> : null}
          </div>

          <div>
            <label htmlFor="registerConfirm" className="field-label">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <PasswordInput
                id="registerConfirm"
                value={form.confirm}
                onChange={update('confirm')}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                error={errors.confirm}
                className="pl-11"
              />
            </div>
            {errors.confirm ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.confirm}</p> : null}
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-ink-muted">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => {
                  setAccepted(event.target.checked);
                  setErrors((current) => ({ ...current, accepted: undefined }));
                }}
                className="mt-0.5 h-4 w-4 rounded border-ink/25 accent-ink"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-ink underline underline-offset-2">
                  terms of service
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" className="font-semibold text-ink underline underline-offset-2">
                  privacy policy
                </Link>
                .
              </span>
            </label>
            {errors.accepted ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.accepted}</p> : null}
          </div>

          <button
            type="submit"
            disabled={register.isPending}
            className={buttonClasses({ size: 'lg', className: 'w-full' })}
          >
            {register.isPending ? (
              <>
                <Spinner className="h-4 w-4" /> Creating account…
              </>
            ) : (
              <>
                Create account <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from }}
            className="font-semibold text-ink underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>

        <p className="mt-6 text-center text-[11px] leading-5 text-ink-muted">
          We will only email you about your account and, if you opt in, the good stuff. No spam, ever.
        </p>
      </div>
    </AuthShell>
  );
}
