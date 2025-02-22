import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Minus,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ProductGallery from '@/components/product/ProductGallery';
import ProductCard from '@/components/product/ProductCard';
import QuantityStepper from '@/components/ui/QuantityStepper';
import Rating from '@/components/ui/Rating';
import PageLoader from '@/components/ui/PageLoader';
import EmptyState from '@/components/ui/EmptyState';
import { buttonClasses } from '@/components/ui/Button';
import { useProduct } from '@/hooks/useProducts';
import { addItem } from '@/features/cart/cartSlice';
import { openCart } from '@/features/ui/uiSlice';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import { cn } from '@/utils/cn';
import {
  discountPercent,
  formatCurrency,
  genderLabel,
  genderPath,
} from '@/utils/format';

const tabs = [
  { id: 'description', label: 'Description' },
  { id: 'details', label: 'The details' },
  { id: 'shipping', label: 'Shipping & returns' },
];

const assurances = [
  { Icon: Truck, title: 'Free shipping over $150', description: 'Dispatched within 24 hours' },
  { Icon: RefreshCw, title: '30-day returns', description: 'No-fuss exchanges, always' },
  { Icon: ShieldCheck, title: 'Secure checkout', description: 'Your details stay private' },
];

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const { data, isLoading, isError, refetch } = useProduct(slug);
  const product = data?.data;
  const related = data?.related || [];

  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    setQuantity(1);
    setActiveTab('description');
    setSelectedSize(product?.sizes?.length === 1 ? product.sizes[0] : null);
  }, [product?.id, product?.sizes?.length]);

  useEffect(() => {
    if (product) document.title = `${product.title} — Dine Market`;
  }, [product]);

  if (isLoading) {
    return (
      <div className="container-page py-10">
        <PageLoader label="Loading product" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={ShoppingBag}
          title="This piece could not be found"
          description="It may have sold out or moved. Browse the collection for something similar."
          actionLabel="Browse the collection"
          actionTo="/shop"
        />
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const discount = discountPercent(product.price, product.comparePrice);
  const soldOut = !product.inStock;
  const lowStock = product.inStock && product.stock <= 5;
  const hasSizes = product.sizes?.length > 0;

  const addToBag = ({ goToCheckout = false } = {}) => {
    if (soldOut) return;

    if (hasSizes && !selectedSize) {
      toast.error('Please choose a size first');
      return;
    }

    dispatch(
      addItem({
        product,
        quantity,
        size: selectedSize,
      })
    );

    if (goToCheckout) {
      if (isAuthenticated) {
        navigate('/checkout');
      } else {
        toast.success('Added to your bag — sign in to check out');
        navigate('/login', { state: { from: { pathname: '/checkout' } } });
      }
      return;
    }

    toast.success('Added to your bag');
    dispatch(openCart());
  };

  return (
    <>
      <div className="border-b border-ink/10 bg-white/40">
        <nav
          className="container-page flex flex-wrap items-center gap-1.5 py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted"
          aria-label="Breadcrumb"
        >
          <Link to="/" className="transition hover:text-ink">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-ink/30" />
          <Link to="/shop" className="transition hover:text-ink">
            Shop
          </Link>
          <ChevronRight className="h-3 w-3 text-ink/30" />
          <Link to={genderPath(product.gender)} className="transition hover:text-ink">
            {genderLabel(product.gender)}
          </Link>
          <ChevronRight className="h-3 w-3 text-ink/30" />
          <span className="max-w-[220px] truncate text-ink">{product.title}</span>
        </nav>
      </div>

      <section className="container-page py-8 sm:py-10 lg:py-14">
        <div className="grid gap-9 lg:grid-cols-[1.03fr_0.97fr] lg:gap-14 xl:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery images={product.images} title={product.title} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
              <Link to={genderPath(product.gender)} className="transition hover:text-ink">
                {genderLabel(product.gender)}
              </Link>
              <span className="h-1 w-1 rounded-full bg-accent-dark" />
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="transition hover:text-ink"
              >
                {product.category}
              </Link>
              {product.featured ? (
                <>
                  <span className="h-1 w-1 rounded-full bg-accent-dark" />
                  <span className="text-accent-dark">Bestseller</span>
                </>
              ) : null}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-[-0.02em] sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating value={product.rating} count={product.reviewCount} size="lg" />
              <span className="text-xs text-ink-muted">
                {product.reviewCount > 0
                  ? `${product.reviewCount} verified reviews`
                  : 'New arrival — be the first to review'}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                  soldOut
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    soldOut ? 'bg-rose-500' : 'bg-emerald-500'
                  )}
                />
                {soldOut ? 'Sold out' : 'In stock'}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-bold">{formatCurrency(product.price)}</span>
              {product.comparePrice ? (
                <span className="text-base text-ink-muted line-through">
                  {formatCurrency(product.comparePrice)}
                </span>
              ) : null}
              {discount > 0 ? (
                <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                  Save {discount}%
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-[11px] text-ink-muted">Tax included. Shipping calculated at checkout.</p>

            <p className="mt-6 text-sm leading-7 text-ink-muted">{product.description}</p>

            <div className="mt-7 space-y-6 border-t border-ink/10 pt-6">
              {hasSizes ? (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                      Choose a size
                    </p>
                    <span className="text-[11px] text-ink-muted">True to size</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={selectedSize === size}
                        className={cn(
                          'min-w-[52px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition',
                          selectedSize === size
                            ? 'border-ink bg-ink text-white'
                            : 'border-ink/15 bg-white text-ink hover:border-ink'
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {product.colors?.length > 0 ? (
                <div>
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    Available colourways
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <span key={color} className="chip">
                        <span className="h-2 w-2 rounded-full bg-accent-dark/70" />
                        {color}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  max={Math.max(1, product.stock)}
                  className="self-start"
                />
                {lowStock ? (
                  <p className="text-xs font-semibold text-rose-600">
                    Only {product.stock} left — worth not waiting.
                  </p>
                ) : soldOut ? (
                  <p className="text-xs font-semibold text-ink-muted">This piece is currently sold out.</p>
                ) : (
                  <p className="text-xs text-ink-muted">Ready to ship within 24 hours.</p>
                )}
              </div>

              <div className="grid gap-2.5">
                <button
                  type="button"
                  onClick={() => addToBag()}
                  disabled={soldOut}
                  className={buttonClasses({ size: 'lg', className: 'w-full' })}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {soldOut ? 'Sold out' : 'Add to bag'}
                </button>
                <button
                  type="button"
                  onClick={() => addToBag({ goToCheckout: true })}
                  disabled={soldOut}
                  className={buttonClasses({ variant: 'outline', size: 'lg', className: 'w-full' })}
                >
                  Buy it now <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 rounded-2xl bg-paper-100 p-4 sm:grid-cols-3">
                {assurances.map(({ Icon, title, description }) => (
                  <div key={title} className="flex items-start gap-2.5 sm:flex-col sm:gap-2">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark sm:mt-0" strokeWidth={1.7} />
                    <div>
                      <p className="text-[12px] font-semibold leading-tight">{title}</p>
                      <p className="mt-0.5 text-[10px] text-ink-muted">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-[11px] text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent-dark" />
              SKU DM-{String(product.id).padStart(4, '0')} · Quality checked by hand
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-ink/10 pt-10 lg:mt-20">
          <div className="flex gap-6 overflow-x-auto border-b border-ink/10 no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative shrink-0 pb-4 text-sm font-semibold transition',
                  activeTab === tab.id ? 'text-ink' : 'text-ink-muted hover:text-ink'
                )}
              >
                {tab.label}
                {activeTab === tab.id ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />
                ) : null}
              </button>
            ))}
          </div>

          <div className="max-w-3xl py-7 text-sm leading-7 text-ink-muted">
            {activeTab === 'description' ? (
              <div className="space-y-4">
                <p>{product.description}</p>
                <p>
                  Part of our considered essentials collection, this piece is designed to slot
                  effortlessly into your existing wardrobe. Pair it with denim for the everyday, or
                  dress it up with tailoring when the occasion calls.
                </p>
              </div>
            ) : null}

            {activeTab === 'details' ? (
              <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {[
                  ['Category', product.category],
                  ['Department', genderLabel(product.gender)],
                  ['Available sizes', product.sizes?.length ? product.sizes.join(', ') : 'One size'],
                  ['Colourways', product.colors?.length ? product.colors.join(', ') : 'As shown'],
                  ['Stock', soldOut ? 'Sold out' : `${product.stock} available`],
                  ['Reference', `DM-${String(product.id).padStart(4, '0')}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-6 border-b border-ink/5 pb-2">
                    <dt className="font-medium text-ink">{label}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {activeTab === 'shipping' ? (
              <div className="space-y-4">
                <p>
                  Orders are dispatched within one business day. Shipping is free for orders over
                  $150; otherwise a flat fee of $9.99 applies. Delivery typically takes 2–4 business
                  days.
                </p>
                <p>
                  Changed your mind? You have 30 days from delivery to return or exchange unworn
                  pieces with tags attached. Read the full{' '}
                  <Link to="/shipping-returns" className="font-semibold text-ink underline underline-offset-4">
                    shipping & returns policy
                  </Link>
                  .
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {related.length > 0 ? (
          <div className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">You may also like</p>
                <h2 className="heading-md">Pieces that pair well</h2>
              </div>
              <Link to={genderPath(product.gender)} className="btn-outline btn-sm shrink-0">
                View collection <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
              {related.map((item, index) => (
                <ProductCard key={item.id} product={item} index={index} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink px-6 py-6 text-white sm:px-8">
          <div>
            <p className="font-display text-xl font-bold">Need a hand choosing?</p>
            <p className="mt-1 text-sm text-white/55">Our team can help with sizing, styling and gifting.</p>
          </div>
          <Link to="/contact" className={buttonClasses({ variant: 'accent', size: 'sm' })}>
            Contact us <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
          <Link to="/shop" className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-accent-dark">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the collection
          </Link>
          <span className="text-ink/20">·</span>
          <span className="inline-flex items-center gap-1.5">
            <PackageCheck className="h-3.5 w-3.5" /> Packed with care, every time
          </span>
          <span className="text-ink/20">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" /> 100% quality checked
          </span>
        </div>
      </section>
    </>
  );
}
