import { Link } from 'react-router-dom';
import { ArrowRight, Star, Truck } from 'lucide-react';
import { buttonClasses } from '@/components/ui/Button';
import Rating from '@/components/ui/Rating';

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-sky/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blush/70 blur-3xl" />

      <div className="container-page grid items-center gap-12 py-12 lg:grid-cols-[1.03fr_0.97fr] lg:gap-16 lg:py-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-dark" />
            New season · up to 70% off
          </span>

          <h1 className="mt-6 text-balance font-display text-[46px] leading-[0.98] tracking-[-0.03em] sm:text-6xl xl:text-[76px]">
            An industrial take on{' '}
            <span className="relative isolate whitespace-nowrap">
              streetwear
              <span className="absolute inset-x-0 bottom-1 -z-10 h-3.5 rounded-sm bg-accent/60 sm:h-4" />
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-[15px] leading-7 text-ink-muted sm:text-base">
            Anyone can beat you, but no one can beat your outfit. Discover elevated everyday
            essentials — thoughtfully made, endlessly wearable.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/shop" className={buttonClasses({ size: 'lg' })}>
              Start shopping <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/shop/women" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
              Explore new arrivals
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-ink/10 pt-6">
            <div>
              <Rating value={4.9} showValue={false} />
              <p className="mt-1.5 text-xs text-ink-muted">
                <span className="font-semibold text-ink">4.9/5</span> from 2,000+ customers
              </p>
            </div>
            <div className="h-8 w-px bg-ink/10" />
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Truck className="h-5 w-5 text-accent-dark" />
              <span>
                Free shipping
                <br />
                over $150
              </span>
            </div>
            <div className="hidden h-8 w-px bg-ink/10 sm:block" />
            <div className="hidden items-center gap-2 text-xs text-ink-muted sm:flex">
              <Star className="h-5 w-5 text-accent-dark" fill="currentColor" strokeWidth={0} />
              <span>
                30-day easy
                <br />
                returns
              </span>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] animate-fade-up animate-delay-100">
          <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full border border-ink/10 sm:-right-8 sm:h-40 sm:w-40" />
          <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-accent/20 blur-xl sm:-left-8" />

          <div className="relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-paper-200 shadow-soft">
            <div className="absolute inset-x-0 top-0 h-52 rounded-b-[100%] bg-blush/80" />
            <img
              src="/assets/hero-image.webp"
              alt="Model wearing a sand-coloured belted midi dress from Dine Market"
              className="relative mx-auto h-[400px] w-full object-contain object-bottom mix-blend-multiply sm:h-[520px]"
            />
          </div>

          <div className="absolute -left-3 top-8 hidden items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-soft backdrop-blur sm:-left-8 sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky text-ink">
              <Truck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold">Free express shipping</p>
              <p className="text-[11px] text-ink-muted">On all orders over $150</p>
            </div>
          </div>

          <div className="absolute -bottom-5 right-3 rounded-2xl bg-ink px-5 py-4 text-white shadow-soft sm:right-8">
            <div className="flex items-center gap-2">
              <Rating value={5} showValue={false} />
            </div>
            <p className="mt-1.5 text-xs font-semibold">2,000+ happy customers</p>
            <p className="text-[10px] text-white/50">and counting</p>
          </div>
        </div>
      </div>
    </section>
  );
}
