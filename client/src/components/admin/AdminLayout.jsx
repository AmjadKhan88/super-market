import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '@/components/layout/Logo';
import { selectUser } from '@/features/auth/authSlice';
import { useLogout } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';
import { initials } from '@/utils/format';

const navigation = [
  { to: '/admin', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', Icon: Package },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingCart },
  { to: '/admin/messages', label: 'Messages', Icon: MessageSquare },
];

function pageTitle(pathname) {
  if (pathname === '/admin') return 'Dashboard';
  if (pathname === '/admin/products') return 'Products';
  if (pathname === '/admin/products/new') return 'Add product';
  if (pathname.includes('/admin/products/') && pathname.endsWith('/edit')) return 'Edit product';
  if (pathname === '/admin/orders') return 'Orders';
  if (pathname === '/admin/messages') return 'Messages';
  return 'Admin';
}

export default function AdminLayout() {
  const user = useSelector(selectUser);
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    toast.success('Signed out of the admin');
    navigate('/');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Logo inverted />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close admin menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 py-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">Workspace</p>
        <nav className="mt-3 space-y-1" aria-label="Admin navigation">
          {navigation.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-white/55 hover:bg-white/5 hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn('h-[18px] w-[18px]', isActive ? 'text-accent' : 'text-white/40')} />
                  <span className="flex-1">{label}</span>
                  {isActive ? <ChevronRight className="h-3.5 w-3.5 text-white/30" /> : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="px-5">
        <Link
          to="/admin/products/new"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-xs font-semibold text-white/75 transition hover:border-accent hover:text-accent"
        >
          <Sparkles className="h-3.5 w-3.5" /> Add a new product
        </Link>
      </div>

      <div className="mt-auto space-y-2 border-t border-white/10 p-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-white/55 transition hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" /> View storefront
        </Link>

        <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-ink">
              {initials(user?.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">{user?.name}</p>
            <p className="truncate text-[10px] text-white/40">Administrator</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-7 w-7 items-center justify-center rounded-full text-white/40 transition hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="px-1 pt-1 text-[10px] text-white/25">Dine Market admin · v2.0</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] lg:block">{sidebar}</aside>

      <div
        className={cn(
          'fixed inset-0 z-[60] lg:hidden',
          drawerOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={cn(
            'absolute inset-0 bg-ink/50 backdrop-blur-[2px] transition-opacity',
            drawerOpen ? 'opacity-100' : 'opacity-0'
          )}
        />
        <aside
          className={cn(
            'absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl transition-transform duration-300',
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {sidebar}
        </aside>
      </div>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/90 backdrop-blur-md">
          <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Admin <span className="mx-1 text-ink/20">/</span>{' '}
                {pageTitle(location.pathname)}
              </p>
              <p className="truncate font-display text-lg font-bold leading-tight">
                {pageTitle(location.pathname)}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                to="/"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 text-xs font-semibold transition hover:border-ink sm:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Storefront
              </Link>
              <Link
                to="/admin/products/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-xs font-semibold text-white transition hover:bg-ink-soft"
              >
                <Package className="h-3.5 w-3.5" /> New product
              </Link>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
