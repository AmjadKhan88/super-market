import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const categories = [
  {
    label: 'Women',
    caption: 'Soft tailoring & everyday layers',
    to: '/shop/women',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Men',
    caption: 'Modern staples, built to last',
    to: '/shop/men',
    image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Kids',
    caption: 'Ready for every adventure',
    to: '/shop/kids',
    image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=900&q=80',
  },
];

export default function ShopByCategory() {
  return (
    <section className="section">
      <div className="container-page">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">Shop by category</p>
            <h2 className="heading-lg">Find your everyday uniform</h2>
          </div>
          <Link
            to="/shop"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline sm:flex"
          >
            All products <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
          {categories.map((category, index) => (
            <Link
              key={category.label}
              to={category.to}
              className="group relative overflow-hidden rounded-3xl bg-ink"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="aspect-[4/5] w-full sm:aspect-[3/4]">
                <img
                  src={category.image}
                  alt={`Shop ${category.label}`}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white sm:p-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                    Collection
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{category.label}</h3>
                  <p className="mt-1 text-xs text-white/65">{category.caption}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 backdrop-blur transition group-hover:bg-accent group-hover:text-ink">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
