import { Headphones, RefreshCw, ShieldCheck, Truck } from 'lucide-react';

const benefits = [
  {
    Icon: Truck,
    title: 'Free shipping',
    description: 'On orders over $150',
  },
  {
    Icon: RefreshCw,
    title: '30-day returns',
    description: 'Easy, no-fuss exchanges',
  },
  {
    Icon: ShieldCheck,
    title: 'Secure checkout',
    description: 'Your data stays protected',
  },
  {
    Icon: Headphones,
    title: 'Here to help',
    description: 'Support 7 days a week',
  },
];

export default function BenefitStrip() {
  return (
    <section className="border-y border-ink/10 bg-white/60">
      <div className="container-page grid grid-cols-2 divide-ink/10 py-6 sm:divide-x lg:grid-cols-4">
        {benefits.map(({ Icon, title, description }) => (
          <div key={title} className="flex items-center gap-3 px-1 py-3 sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
            <div>
              <p className="text-[13px] font-semibold">{title}</p>
              <p className="text-[11px] text-ink-muted">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
