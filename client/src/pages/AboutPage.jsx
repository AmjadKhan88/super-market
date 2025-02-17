import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Factory,
  Leaf,
  PackageCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { buttonClasses } from '@/components/ui/Button';

const stats = [
  { value: '2,000+', label: 'Happy customers' },
  { value: '24h', label: 'Dispatch window' },
  { value: '30 days', label: 'Easy returns' },
  { value: '100%', label: 'Quality checked' },
];

const values = [
  {
    Icon: Sparkles,
    title: 'Design with intention',
    description:
      'Every piece starts with a simple question: will this still feel good to wear in five years? If the answer is no, it does not make the collection.',
  },
  {
    Icon: BadgeCheck,
    title: 'Quality over quantity',
    description:
      'We release small, considered drops rather than endless collections. Fewer, better pieces — made to be worn on repeat.',
  },
  {
    Icon: Leaf,
    title: 'A lighter footprint',
    description:
      'Comfort-first fabrics, responsible partners and packaging that does not outstay its welcome. Progress, not perfection.',
  },
  {
    Icon: Factory,
    title: 'People first',
    description:
      'We work closely with small, family-owned workshops. Fair terms, safe conditions and long-term relationships are non-negotiable.',
  },
];

export default function AboutPage() {
  useEffect(() => {
    document.title = 'Our Story — Dine Market';
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="Clothes for the life you actually live"
        description="Dine Market began with a simple frustration: everyday essentials were either beautifully made and unaffordable, or affordable and forgettable. We set out to close that gap."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About us' }]}
      >
        <Link to="/shop" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          Explore the collection <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </PageHeader>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
          <div className="relative">
            <div className="overflow-hidden rounded-[2.5rem] border border-ink/10 bg-paper-200">
              <img
                src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80"
                alt="The Dine Market studio rail"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-3 hidden max-w-[240px] rounded-2xl bg-ink p-5 text-white shadow-soft sm:block lg:-right-8">
              <p className="font-display text-3xl font-bold text-accent">2018</p>
              <p className="mt-1 text-xs leading-5 text-white/60">
                The year we started with twelve pieces, one rail and a very small studio.
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow mb-3">Where it started</p>
            <h2 className="heading-lg text-balance">A small studio, a stubborn idea.</h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-ink-muted sm:text-[15px]">
              <p>
                Our founder spent years watching friends cycle through clothes that lost their shape,
                their colour, or their appeal after a handful of wears. The problem was not taste — it
                was the gap between what things cost to make well and what people were being asked to
                pay for them.
              </p>
              <p>
                So we started small. We partnered directly with workshops we could visit in person,
                chose fabrics for how they felt after fifty washes, and designed a tight collection
                around pieces we actually reached for every day.
              </p>
              <p>
                Today, that same philosophy guides everything we do. We are still small, still
                independent, and still asking the same question before anything goes live: would we
                wear this ourselves, for years?
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-2">
              {['Women', 'Men', 'Kids', 'Accessories'].map((label) => (
                <span key={label} className="chip">
                  {label}
                </span>
              ))}
            </div>

            <Link to="/shop" className={buttonClasses({ className: 'mt-7' })}>
              Shop the collection <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-white/60">
        <div className="container-page grid grid-cols-2 gap-6 py-10 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="font-display text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{stat.value}</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-white/50">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3">What we stand for</p>
            <h2 className="heading-lg text-balance">Fewer things, made properly.</h2>
            <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-[15px]">
              These four principles shape every decision — from the fabrics we choose to the box that
              arrives at your door.
            </p>
          </div>

          <div className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {values.map(({ Icon, title, description }) => (
              <div key={title} className="rounded-3xl border border-ink/10 bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-2 lg:items-stretch">
          <div className="order-2 flex flex-col justify-between rounded-3xl bg-ink p-7 text-white sm:p-10 lg:order-1">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                A note from the founder
              </p>
              <blockquote className="mt-5 font-display text-2xl font-semibold leading-tight tracking-[-0.01em] sm:text-3xl">
                “We would rather make twelve pieces people love than a hundred they forget. That is the
                whole strategy.”
              </blockquote>
              <p className="mt-5 text-sm leading-6 text-white/55">
                Dine Market is a work in progress, and we like it that way. Every collection teaches us
                something; every piece of feedback makes the next one better.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-display text-lg font-bold text-ink">
                D
              </span>
              <div>
                <p className="text-sm font-semibold">The Dine Market team</p>
                <p className="text-xs text-white/50">Lahore, Pakistan</p>
              </div>
            </div>
          </div>

          <div className="order-1 grid gap-4 sm:grid-cols-2 lg:order-2">
            <div className="overflow-hidden rounded-3xl bg-paper-200 sm:mt-8">
              <img
                src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80"
                alt="Garments being prepared in the studio"
                className="h-full min-h-[260px] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-3xl bg-paper-200">
              <img
                src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80"
                alt="Rack of carefully selected clothing"
                className="h-full min-h-[260px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-0 sm:pt-0">
        <div className="container-page">
          <div className="flex flex-col items-center justify-between gap-5 rounded-[2rem] bg-paper-100 px-6 py-8 text-center sm:flex-row sm:text-left sm:px-10">
            <div className="flex items-center gap-4">
              <span className="hidden h-12 w-12 items-center justify-center rounded-full bg-white text-accent-dark sm:flex">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold">Come along for the next chapter</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  New drops, studio notes and early access — straight to your inbox.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/shop" className={buttonClasses({ size: 'md' })}>
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className={buttonClasses({ variant: 'outline', size: 'md' })}>
                Say hello
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="h-4 w-4 text-accent-dark" /> Packed by hand
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-accent-dark" /> Quality checked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Leaf className="h-4 w-4 text-accent-dark" /> Considered materials
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-accent-dark" /> Designed in Lahore
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
