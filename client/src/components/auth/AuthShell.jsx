import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import Logo from '@/components/layout/Logo';

const highlights = [
  { Icon: Truck, text: 'Free express shipping over $150' },
  { Icon: ShieldCheck, text: 'Secure checkout, every time' },
  { Icon: Sparkles, text: 'New pieces added weekly' },
];

export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-ink lg:block">
        <img
          src="/assets/hero-image.webp"
          alt="Dine Market new season collection"
          className="absolute inset-0 h-full w-full object-cover object-top opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink/90" />

        <div className="relative flex h-full min-h-screen flex-col justify-between p-10 xl:p-14">
          <Logo inverted />

          <div className="max-w-md text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
              Considered everyday essentials
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-[-0.02em] xl:text-5xl">
              Dress well.
              <br />
              Live simply.
              <br />
              Keep it forever.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/60">
              Join a community that believes good design should feel effortless — from the first
              click to the final unwrap.
            </p>

            <ul className="mt-8 space-y-3">
              {highlights.map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-white/75">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5">
                    <Icon className="h-4 w-4 text-accent" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-white/35">
            © {new Date().getFullYear()} Dine Market. Crafted with care in Lahore.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="container-page flex items-center justify-between py-5">
          <Logo className="lg:hidden" />
          <Link
            to="/shop"
            className="ml-auto inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Continue shopping
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="container-page flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 py-5 text-[11px] text-ink-muted">
          <span>© {new Date().getFullYear()} Dine Market</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="transition hover:text-ink">
              Privacy
            </Link>
            <Link to="/shipping-returns" className="transition hover:text-ink">
              Shipping & returns
            </Link>
            <Link to="/contact" className="transition hover:text-ink">
              Help
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
