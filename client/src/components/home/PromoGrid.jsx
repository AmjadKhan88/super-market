import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, MoveUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import SectionHeading from '@/components/ui/SectionHeading';
import { buttonClasses } from '@/components/ui/Button';
import { formatCurrency } from '@/utils/format';

const rightPromos = [
  {
    title: 'Flex Sweatshirt',
    price: 75,
    comparePrice: 100,
    image: '/assets/event2.webp',
    tone: 'bg-paper-200',
    to: '/shop',
  },
  {
    title: 'Flex Bomber Jacket',
    price: 75,
    comparePrice: 100,
    image: '/assets/event3.webp',
    tone: 'bg-blush',
    to: '/shop',
  },
];

const PROMO_CODE = 'DINEWEEKENDABLE';

export default function PromoGrid() {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      toast.success('Promo code copied');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Copy failed — please copy the code manually');
    }
  };

  return (
    <section className="section pt-4 sm:pt-6">
      <div className="container-page">
        <SectionHeading
          eyebrow="Promotions"
          title="Our seasonal promotions"
          description="Limited-time prices on pieces we love. Once they are gone, they are gone."
          action={
            <Link to="/shop?onSale=true" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
              Shop all offers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-9 grid gap-4 lg:grid-cols-2">
          <div className="grid gap-4">
            <div className="relative min-h-[230px] overflow-hidden rounded-3xl bg-[#dce6e9] p-7 sm:p-8">
              <div className="relative z-10 max-w-[62%]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                  Get up to
                </p>
                <p className="mt-2 font-display text-4xl font-bold leading-none sm:text-5xl">
                  60<span className="text-accent-dark">%</span>
                </p>
                <p className="mt-2 text-sm font-medium text-ink/70">off for the summer season</p>
                <Link
                  to="/shop?onSale=true"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 hover:text-accent-dark"
                >
                  Shop the edit <MoveUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <img
                src="/assets/event1.webp"
                alt="Summer promotion"
                className="absolute bottom-0 right-0 h-[92%] w-[46%] object-contain object-bottom mix-blend-multiply"
              />
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-ink p-7 text-white sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -bottom-16 right-10 h-48 w-48 rounded-full bg-accent/10 blur-2xl" />
              <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
                    For a limited time
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
                    Get 30% off
                  </p>
                  <p className="mt-1 text-xs text-white/55">Use the promo code at checkout</p>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold tracking-[0.12em] transition hover:border-accent hover:text-accent"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {PROMO_CODE}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {rightPromos.map((promo) => (
              <Link
                key={promo.title}
                to={promo.to}
                className={`group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-3xl p-5 sm:min-h-[360px] sm:p-6 ${promo.tone}`}
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                    Dine essentials
                  </p>
                  <h3 className="mt-1.5 max-w-[150px] font-display text-lg font-bold leading-tight">
                    {promo.title}
                  </h3>
                  <p className="mt-2 flex items-center gap-2 text-sm">
                    <del className="text-ink-muted/70">{formatCurrency(promo.comparePrice)}</del>
                    <span className="font-bold">{formatCurrency(promo.price)}</span>
                  </p>
                </div>
                <img
                  src={promo.image}
                  alt={promo.title}
                  loading="lazy"
                  className="mt-4 h-[62%] w-full object-contain object-bottom mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-ink opacity-0 backdrop-blur transition group-hover:opacity-100">
                  <MoveUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
