import { Link } from 'react-router-dom';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import Rating from '@/components/ui/Rating';
import { cn } from '@/utils/cn';
import { discountPercent, formatCurrency, genderLabel } from '@/utils/format';

export default function ProductCard({ product, className, index = 0 }) {
  const discount = discountPercent(product.price, product.comparePrice);
  const soldOut = !product.inStock;

  return (
    <Link
      to={`/product/${product.slug}`}
      className={cn('group block', className)}
      style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
      aria-label={`View ${product.title}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-paper-100">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.title}
            loading="lazy"
            className={cn(
              'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105',
              soldOut && 'opacity-60 grayscale-[35%]'
            )}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-muted/40">
            <ShoppingBag className="h-10 w-10" strokeWidth={1.2} />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 ? (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
              −{discount}%
            </span>
          ) : null}
          {product.featured && !discount ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink backdrop-blur">
              Bestseller
            </span>
          ) : null}
          {soldOut ? (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Sold out
            </span>
          ) : null}
        </div>

        <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-ink opacity-0 shadow-card transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            {genderLabel(product.gender)} · {product.category}
          </p>
          {product.rating > 0 ? (
            <Rating value={product.rating} count={product.reviewCount} size="sm" className="hidden xs:flex" />
          ) : null}
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-accent-dark sm:text-[15px]">
          {product.title}
        </h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-bold sm:text-[15px]">{formatCurrency(product.price)}</span>
          {product.comparePrice ? (
            <span className="text-xs text-ink-muted line-through">
              {formatCurrency(product.comparePrice)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
