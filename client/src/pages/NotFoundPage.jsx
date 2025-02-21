import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Home, Search } from 'lucide-react';
import { buttonClasses } from '@/components/ui/Button';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found — Dine Market';
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-blush/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-sky/60 blur-3xl" />

      <div className="container-page relative py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-accent-dark shadow-sm">
            <Compass className="h-6 w-6" />
          </span>
          <p className="eyebrow mt-6">Error 404</p>
          <p className="mt-2 font-display text-[92px] font-bold leading-none tracking-[-0.05em] text-ink/10 sm:text-[140px]">
            404
          </p>
          <h1 className="-mt-7 font-display text-3xl font-bold tracking-[-0.02em] sm:-mt-10 sm:text-4xl">
            This page went out of stock
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink-muted">
            The link may be old, the page may have moved, or we simply misplaced it. Let&apos;s get you
            back to something worth wearing.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link to="/" className={buttonClasses({ size: 'lg' })}>
              <Home className="h-4 w-4" /> Back home
            </Link>
            <Link to="/shop" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
              <Search className="h-4 w-4" /> Browse the shop
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { label: 'Shop women', to: '/shop/women', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=70' },
            { label: 'Shop men', to: '/shop/men', image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=500&q=70' },
            { label: 'Shop kids', to: '/shop/kids', image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=500&q=70' },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="group relative overflow-hidden rounded-2xl bg-ink"
            >
              <img
                src={item.image}
                alt=""
                className="h-40 w-full object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-sm font-semibold text-white">
                {item.label}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-ink-muted">
          Think this is a mistake?{' '}
          <Link to="/contact" className="font-semibold text-ink underline underline-offset-4">
            Let us know
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
