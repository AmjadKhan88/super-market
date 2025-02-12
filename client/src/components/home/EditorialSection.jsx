import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Leaf, PackageCheck, Sparkles } from 'lucide-react';
import { buttonClasses } from '@/components/ui/Button';

const features = [
  {
    Icon: Leaf,
    title: 'Considered materials',
    description:
      'Comfort-first fabrics chosen for durability and a lighter footprint, without compromising on feel.',
  },
  {
    Icon: BadgeCheck,
    title: '100% quality checked',
    description:
      'Every piece is inspected by hand before it leaves our studio. No shortcuts, no surprises.',
  },
  {
    Icon: Sparkles,
    title: 'Modern design',
    description:
      'An evolving design language where clean silhouettes meet details that make an outfit feel like yours.',
  },
  {
    Icon: PackageCheck,
    title: 'Bulk order friendly',
    description:
      'Planning something bigger? Talk to us about special pricing for teams, events and gifting.',
  },
];

export default function EditorialSection() {
  return (
    <section className="section relative overflow-hidden bg-white/50">
      <div className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-display text-[18vw] font-bold leading-none text-ink/[0.025]">
        DINE
      </div>

      <div className="container-page relative">
        <div className="mb-9 max-w-2xl">
          <p className="eyebrow mb-3">Our promise</p>
          <h2 className="heading-lg text-balance">
            Unique and authentic.
            <br />
            Made for the long run.
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {features.map(({ Icon, title, description }) => (
              <div key={title}>
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-ink-muted">{description}</p>
              </div>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-paper-200">
            <img
              src="https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1000&q=80"
              alt="Model in a neutral-toned outfit"
              loading="lazy"
              className="h-full min-h-[420px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
              <p className="max-w-sm text-sm leading-6 text-white/80">
                This piece is ethically crafted in a small, family-owned workshop with unmatched
                attention to detail and care. Natural colourways, traceable fibres, made to last.
              </p>
              <Link
                to="/shop"
                className={buttonClasses({
                  variant: 'accent',
                  size: 'sm',
                  className: 'mt-5',
                })}
              >
                See all products <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
