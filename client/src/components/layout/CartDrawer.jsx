import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import {
  removeItem,
  selectCartItems,
  selectCartSubtotal,
  setQuantity,
} from '@/features/cart/cartSlice';
import { closeCart } from '@/features/ui/uiSlice';
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from '@/utils/format';
import { cn } from '@/utils/cn';
import QuantityStepper from '@/components/ui/QuantityStepper';
import EmptyState from '@/components/ui/EmptyState';
import { buttonClasses } from '@/components/ui/Button';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const open = useSelector((state) => state.ui.cartOpen);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  useEffect(() => {
    if (!open) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') dispatch(closeCart());
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, dispatch]);

  const close = () => dispatch(closeCart());

  return (
    <div
      className={cn('fixed inset-0 z-[70]', open ? 'pointer-events-auto' : 'pointer-events-none')}
      aria-hidden={!open}
    >
      <div
        onClick={close}
        className={cn(
          'absolute inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0'
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={cn(
          'absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold">Your cart</h2>
            <span className="rounded-full bg-paper-200 px-2 py-0.5 text-xs font-semibold">
              {items.reduce((total, item) => total + item.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={close}
            className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-ink/5"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 ? (
          <div className="border-b border-ink/10 bg-white px-5 py-4 sm:px-6">
            <div className="mb-2 flex items-center gap-2 text-xs">
              <Truck className="h-4 w-4 text-accent-dark" />
              {remaining > 0 ? (
                <span>
                  You are <strong>{formatCurrency(remaining)}</strong> away from free shipping
                </span>
              ) : (
                <span className="font-semibold text-success">You unlocked free shipping</span>
              )}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-paper-200">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is empty"
              description="Add something you love — your favourites are waiting."
              actionLabel="Start shopping"
              actionTo="/shop"
              className="mt-10 border-none bg-transparent"
            />
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size || 'one'}`} className="flex gap-3.5">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={close}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-paper-100"
                  >
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                    ) : null}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={close}
                        className="line-clamp-2 text-sm font-semibold leading-snug hover:text-accent-dark"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(removeItem({ productId: item.productId, size: item.size }))
                        }
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-red-50 hover:text-danger"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {item.size ? `Size ${item.size}` : 'One size'}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                      <QuantityStepper
                        size="sm"
                        value={item.quantity}
                        max={item.stock || 99}
                        onChange={(quantity) =>
                          dispatch(
                            setQuantity({ productId: item.productId, size: item.size, quantity })
                          )
                        }
                      />
                      <span className="text-sm font-bold">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-ink/10 bg-white px-5 py-5 sm:px-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Subtotal</span>
              <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Shipping and discounts are calculated at checkout.
            </p>
            <div className="mt-4 grid gap-2">
              <Link to="/checkout" onClick={close} className={buttonClasses({ size: 'md' })}>
                Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/cart" onClick={close} className={buttonClasses({ variant: 'outline', size: 'md' })}>
                View cart
              </Link>
            </div>
            <button
              type="button"
              onClick={close}
              className="mt-3 w-full text-center text-xs font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Continue shopping
            </button>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
