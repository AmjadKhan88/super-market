import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Lock } from 'lucide-react';
import AuthShell from '@/components/auth/AuthShell';
import PasswordInput from '@/components/auth/PasswordInput';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useResetPassword } from '@/hooks/useAuth';
import { getErrorMessage } from '@/api/client';
import { cn } from '@/utils/cn';

const checks = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'Contains a letter', test: (value) => /[A-Za-z]/.test(value) },
  { label: 'Contains a number', test: (value) => /[0-9]/.test(value) },
];

export default function ResetPasswordPage() {
  const { token } = useParams();
  const resetPassword = useResetPassword();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    document.title = 'Reset Password — Dine Market';
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (resetPassword.isPending) return;

    const next = {};
    if (!checks.every((check) => check.test(password))) {
      next.password = 'Your password does not meet the requirements';
    }
    if (confirm !== password) next.confirm = 'Passwords do not match';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    resetPassword.mutate(
      { token, password },
      { onSuccess: () => setDone(true) }
    );
  };

  return (
    <AuthShell>
      {done ? (
        <div className="animate-fade-up text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <p className="eyebrow mt-6">All set</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em]">Password updated</h1>
          <p className="mt-3 text-sm leading-6 text-ink-muted">
            Your password has been changed successfully. Sign in with your new password to continue.
          </p>
          <Link to="/login" className={buttonClasses({ size: 'lg', className: 'mt-7 w-full' })}>
            Sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="animate-fade-up">
          <p className="eyebrow">Account recovery</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
            Choose a new password
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            Pick something strong and memorable. You will use it the next time you sign in.
          </p>

          {resetPassword.isError ? (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700">
              {getErrorMessage(
                resetPassword.error,
                'This reset link is invalid or has expired. Please request a new one.'
              )}
              <Link to="/forgot-password" className="mt-1 block font-semibold underline underline-offset-2">
                Request a new link
              </Link>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="newPassword" className="field-label">
                New password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <PasswordInput
                  id="newPassword"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({ ...current, password: undefined }));
                  }}
                  autoComplete="new-password"
                  placeholder="Create a new password"
                  error={errors.password}
                  className="pl-11"
                />
              </div>
              <div className="mt-2 grid gap-1 sm:grid-cols-3">
                {checks.map((check) => {
                  const passed = check.test(password);
                  return (
                    <span
                      key={check.label}
                      className={cn(
                        'flex items-center gap-1.5 text-[11px]',
                        passed ? 'text-success' : 'text-ink-muted'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-3.5 w-3.5 items-center justify-center rounded-full border',
                          passed ? 'border-success bg-success text-white' : 'border-ink/20'
                        )}
                      >
                        {passed ? <Check className="h-2.5 w-2.5" /> : null}
                      </span>
                      {check.label}
                    </span>
                  );
                })}
              </div>
              {errors.password ? (
                <p className="mt-1.5 text-xs font-medium text-danger">{errors.password}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="field-label">
                Confirm new password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <PasswordInput
                  id="confirmPassword"
                  value={confirm}
                  onChange={(event) => {
                    setConfirm(event.target.value);
                    setErrors((current) => ({ ...current, confirm: undefined }));
                  }}
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  error={errors.confirm}
                  className="pl-11"
                />
              </div>
              {errors.confirm ? (
                <p className="mt-1.5 text-xs font-medium text-danger">{errors.confirm}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={resetPassword.isPending}
              className={buttonClasses({ size: 'lg', className: 'w-full' })}
            >
              {resetPassword.isPending ? (
                <>
                  <Spinner className="h-4 w-4" /> Updating password…
                </>
              ) : (
                <>
                  Update password <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted">
            Link expired?{' '}
            <Link to="/forgot-password" className="font-semibold text-ink underline underline-offset-4">
              Request a new one
            </Link>
          </p>
        </div>
      )}
    </AuthShell>
  );
}
