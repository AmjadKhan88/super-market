import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/layout/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import QuantityStepper from '@/components/ui/QuantityStepper';
import ProductCard from '@/components/product/ProductCard';
import { buttonClasses } from '@/components/ui/Button';
import {
  clearCart,
  removeItem,
  selectCartItems,
  selectCartSubtotal,
  setQuantity,
} from '@/features/cart/cartSlice';
import { useFeaturedProducts } from '@/hooks/useProducts';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatCurrency } from '@/utils/format';

export default function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const featuredQuery = useFeaturedProducts(4);
  const featured = featuredQuery.data?.data || [];

  useEffect(() => {
    document.title = 'Your Bag — Dine Market';
  }, []);

  const handleClear = () => {
    if (!window.confirm('Remove every item from your bag?')) return;
    dispatch(clearCart());
    toast.success('Your bag is now empty');
  };

  return (
    <>
      <PageHeader
        eyebrow="Shopping bag"
        title={count > 0 ? `Your bag (${count})` : 'Your bag'}
        description="Review your pieces, adjust quantities and check out when you are ready."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Your bag' }]}
      />

      <section className="container-page py-8 sm:py-10 lg:py-14">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is waiting"
            description="Add a piece you love — your favourites will be saved here for later."
            actionLabel="Start shopping"
            actionTo="/shop"
            className="mx-auto max-w-2xl"
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)] lg:gap-14">
            <div>
              <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                <p className="text-sm text-ink-muted">
                  {count} {count === 1 ? 'piece' : 'pieces'} in your bag
                </p>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-ink-muted underline underline-offset-4 transition hover:text-danger"
                >
                  Clear bag
                </button>
              </div>

              <ul className="divide-y divide-ink/10">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.size || 'one'}`}
                    className="flex gap-4 py-5 sm:gap-5 sm:py-6"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-paper-100 sm:h-32 sm:w-28"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-ink-muted/40">
                          <ShoppingBag className="h-6 w-6" />
                        </span>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="line-clamp-2 text-sm font-semibold leading-snug transition hover:text-accent-dark sm:text-[15px]"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-1 text-xs text-ink-muted">
                            {item.size ? `Size ${item.size}` : 'One size'}
                            {item.comparePrice ? (
                              <>
                                {' · '}
                                <span className="line-through">{formatCurrency(item.comparePrice)}</span>
                              </>
                            ) : null}
                          </p>
                          <p className="mt-1 text-xs text-ink-muted sm:hidden">
                            {formatCurrency(item.price)} each
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(removeItem({ productId: item.productId, size: item.size }))
                          }
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-red-50 hover:text-danger"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                        <div>
                          <p className="mb-1 hidden text-[11px] uppercase tracking-[0.14em] text-ink-muted sm:block">
                            Quantity
                          </p>
                          <QuantityStepper
                            size="sm"
                            value={item.quantity}
                            max={Math.max(1, item.stock || 99)}
                            onChange={(quantity) =>
                              dispatch(
                                setQuantity({
                                  productId: item.productId,
                                  size: item.size,
                                  quantity,
                                })
                              )
                            }
                          />
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold sm:text-base">
                            {formatCurrency(item.price * item.quantity)}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {formatCurrency(item.price)} each
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition hover:text-accent-dark"
                >
                  <ArrowLeft className="h-4 w-4" /> Continue shopping
                </Link>
                <p className="text-xs text-ink-muted">Prices include tax. Shipping shown below.</p>
              </div>
            </div>

            <aside>
              <div className="sticky top-28 overflow-hidden rounded-3xl border border-ink/10 bg-white">
                <div className="border-b border-ink/10 bg-paper-50 px-6 py-5">
                  <h2 className="font-display text-xl font-bold">Order summary</h2>
                </div>

                <div className="px-6 py-5">
                  <div className="mb-5 rounded-2xl bg-paper-100 px-4 py-3.5">
                    <div className="flex items-center gap-2 text-xs">
                      <Truck className="h-4 w-4 shrink-0 text-accent-dark" />
                      {remaining > 0 ? (
                        <span>
                          You are <strong>{formatCurrency(remaining)}</strong> away from free shipping
                        </span>
                      ) : (
                        <span className="font-semibold text-success">
                          You unlocked free express shipping
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <dl className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-muted">Subtotal</dt>
                      <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-muted">Shipping</dt>
                      <dd className="font-semibold">
                        {shipping === 0 ? (
                          <span className="text-success">Free</span>
                        ) : (
                          formatCurrency(shipping)
                        )}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-t border-ink/10 pt-3">
                      <dt className="font-semibold">Total</dt>
                      <dd className="font-display text-xl font-bold">{formatCurrency(total)}</dd>
                    </div>
                  </dl>

                  <Link
                    to="/checkout"
                    className={buttonClasses({ size: 'lg', className: 'mt-5 w-full' })}
                  >
                    Proceed to checkout <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
                    <Lock className="h-3.5 w-3.5" /> Secure checkout · Cash or card on delivery
                  </div>
                </div>

                <div className="border-t border-ink/10 bg-paper-50 px-6 py-4">
                  <div className="grid gap-2.5 text-[11px] text-ink-muted">
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-accent-dark" /> Secure, encrypted checkout
                    </span>
                    <span className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 text-accent-dark" /> 30-day easy returns
                    </span>
                    <span className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-accent-dark" /> Dispatched within 24 hours
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {featured.length > 0 ? (
          <div className="mt-16 border-t border-ink/10 pt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">Complete the look</p>
                <h2 className="heading-md">You may also love</h2>
              </div>
              <Link to="/shop" className="btn-outline btn-sm shrink-0">
                Shop all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
              {featured.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
