import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LayoutDashboard, LogOut, Package, User, UserRound } from 'lucide-react';
import { selectUser } from '@/features/auth/authSlice';
import { useLogout } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';
import { initials } from '@/utils/format';

export default function UserMenu() {
  const user = useSelector(selectUser);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();

  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
        aria-label="Account menu"
        aria-expanded={open}
      >
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt=""
            className="h-7 w-7 rounded-full border border-ink/10 object-cover"
          />
        ) : user ? (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">
            {initials(user.name)}
          </span>
        ) : (
          <User className="h-5 w-5" />
        )}
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close account menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-fade-in rounded-2xl border border-ink/10 bg-white p-2 shadow-soft">
            {user ? (
              <>
                <div className="border-b border-ink/5 px-3 py-2.5">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-ink-muted">{user.email}</p>
                </div>
                <div className="py-1.5">
                  <Link
                    to="/account/profile"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-paper-100"
                  >
                    <UserRound className="h-4 w-4 text-ink-muted" /> My profile
                  </Link>
                  <Link
                    to="/account/orders"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-paper-100"
                  >
                    <Package className="h-4 w-4 text-ink-muted" /> My orders
                  </Link>
                  {user.role === 'admin' ? (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-paper-100"
                    >
                      <LayoutDashboard className="h-4 w-4 text-ink-muted" /> Admin dashboard
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-danger transition hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <div className="space-y-1 p-1">
                <p className="px-2 pb-1 pt-1 text-sm font-semibold">Welcome to Dine Market</p>
                <p className="px-2 pb-2 text-xs leading-5 text-ink-muted">
                  Sign in for faster checkout and order tracking.
                </p>
                <Link
                  to="/login"
                  className="flex items-center justify-center rounded-lg bg-ink px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-soft"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    'flex items-center justify-center rounded-lg border border-ink/15 px-3 py-2.5 text-sm font-semibold transition hover:border-ink'
                  )}
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
