import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, Search, ShoppingBag, Sparkles, Truck, X } from 'lucide-react';
import {
  closeMobileNav,
  closeOverlays,
  openCart,
  openMobileNav,
} from '@/features/ui/uiSlice';
import { selectCartCount } from '@/features/cart/cartSlice';
import { selectUser } from '@/features/auth/authSlice';
import { useLogout } from '@/hooks/useAuth';
import { NAV_LINKS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import Logo from './Logo';
import UserMenu from './UserMenu';

export default function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const cartCount = useSelector(selectCartCount);
  const user = useSelector(selectUser);
  const mobileNavOpen = useSelector((state) => state.ui.mobileNavOpen);
  const logout = useLogout();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    dispatch(closeOverlays());
  }, [location.pathname, dispatch]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileNavOpen]);

  const closeMenu = () => dispatch(closeMobileNav());

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-ink px-4 py-2 text-white">
        <div className="container-page flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.14em]">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span className="uppercase">Complimentary shipping on orders over $150</span>
          <span className="hidden text-white/40 sm:inline">·</span>
          <span className="hidden normal-case tracking-normal text-white/60 sm:inline">
            Easy 30-day returns
          </span>
        </div>
      </div>

      <div
        className={cn(
          'border-b border-ink/10 bg-paper/90 backdrop-blur-md transition-shadow',
          scrolled && 'shadow-[0_12px_30px_-24px_rgba(20,20,20,0.45)]'
        )}
      >
        <div className="container-page flex h-[72px] items-center justify-between gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => dispatch(mobileNavOpen ? closeMobileNav() : openMobileNav())}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <Logo className="shrink-0" onClick={closeMenu} />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/shop'}
                className={({ isActive }) => cn('nav-link', isActive && 'nav-link-active')}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <Link
              to="/shop"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5 sm:flex"
              aria-label="Search products"
            >
              <Search className="h-5 w-5" />
            </Link>
            <UserMenu />
            <button
              type="button"
              onClick={() => dispatch(openCart())}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
              aria-label={`Open cart (${cartCount} items)`}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>

      {mobileNavOpen ? (
        <div className="absolute inset-x-0 top-full z-40 max-h-[calc(100vh-110px)] overflow-y-auto border-t border-ink/10 bg-paper shadow-soft lg:hidden">
          <nav className="container-page flex flex-col py-4" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/shop'}
                onClick={closeMenu}
                className={({ isActive }) =>
                  cn(
                    'border-b border-ink/5 py-3.5 font-display text-xl tracking-tight transition',
                    isActive ? 'text-accent-dark' : 'text-ink'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="mt-5 grid gap-2">
              {user ? (
                <>
                  <div className="mb-2 flex items-center justify-between rounded-2xl bg-paper-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold">{user.name}</p>
                      <p className="text-xs text-ink-muted">{user.email}</p>
                    </div>
                    <Link
                      to={user.role === 'admin' ? '/admin' : '/account/profile'}
                      onClick={closeMenu}
                      className="text-xs font-semibold underline underline-offset-4"
                    >
                      Manage
                    </Link>
                  </div>
                  <Link to="/account/orders" onClick={closeMenu} className="btn-outline btn-md">
                    My orders
                  </Link>
                  <button
                    type="button"
                    className="btn-ghost btn-md text-danger"
                    onClick={() => {
                      logout();
                      closeMenu();
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu} className="btn-primary btn-md">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="btn-outline btn-md">
                    Create account
                  </Link>
                </>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
              <Truck className="h-4 w-4 text-accent-dark" /> Free shipping over $150
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
