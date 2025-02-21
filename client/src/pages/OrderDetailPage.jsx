import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  HelpCircle,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/ui/PageLoader';
import EmptyState from '@/components/ui/EmptyState';
import StatusBadge from '@/components/ui/StatusBadge';
import { buttonClasses } from '@/components/ui/Button';
import { useOrder } from '@/hooks/useOrders';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime, orderStatusConfig } from '@/utils/format';

const flow = [
  { status: 'pending', label: 'Order placed', description: 'We received your order' },
  { status: 'processing', label: 'Processing', description: 'Your pieces are being prepared' },
  { status: 'shipped', label: 'Shipped', description: 'On its way to your door' },
  { status: 'delivered', label: 'Delivered', description: 'Enjoy your new pieces' },
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const justPlaced = searchParams.get('placed') === '1';
  const { data, isLoading, isError, error, refetch } = useOrder(id);
  const order = data?.data;

  useEffect(() => {
    if (order) document.title = `Order ${order.orderNumber} — Dine Market`;
  }, [order]);

  if (isLoading) {
    return (
      <div className="container-page py-10">
        <PageLoader label="Loading your order" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Package}
          title="Order not found"
          description={
            error?.response?.status === 403
              ? 'You do not have access to this order. Sign in with the account that placed it.'
              : 'We could not find this order. It may have been removed, or the link is incorrect.'
          }
          actionLabel="View my orders"
          actionTo="/account/orders"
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

  const cancelled = order.status === 'cancelled';
  const activeIndex = flow.findIndex((step) => step.status === order.status);

  return (
    <>
      <PageHeader
        eyebrow="Order details"
        title={order.orderNumber}
        description={`Placed ${formatDateTime(order.createdAt)} · ${order.items.length} ${
          order.items.length === 1 ? 'piece' : 'pieces'
        }`}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'My orders', to: '/account/orders' },
          { label: order.orderNumber },
        ]}
      >
        <StatusBadge status={order.status} className="px-3.5 py-1.5 text-xs" />
      </PageHeader>

      <section className="container-page py-8 sm:py-10 lg:py-12">
        {justPlaced ? (
          <div
            role="status"
            className="mb-8 flex flex-col gap-3 rounded-3xl border border-success/20 bg-success/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-success">Thank you — your order is confirmed</p>
                <p className="mt-0.5 text-sm text-ink-muted">
                  A confirmation email is on its way to {order.email}. We will let you know as soon as
                  it ships.
                </p>
              </div>
            </div>
            <Link to="/shop" className="btn-outline btn-sm shrink-0">
              Keep shopping <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.75fr)] lg:gap-12">
          <div className="space-y-6">
            <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
              <div className="mb-6 flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold">Order progress</h2>
                {cancelled ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-danger">
                    <XCircle className="h-4 w-4" /> Cancelled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                    <Clock className="h-4 w-4" /> Updated {formatDateTime(order.updatedAt)}
                  </span>
                )}
              </div>

              {cancelled ? (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">This order was cancelled</p>
                    <p className="mt-1 text-xs leading-5 text-rose-700">
                      If you did not request a cancellation, or need help placing a new order, please{' '}
                      <Link to="/contact" className="font-semibold underline underline-offset-2">
                        contact our team
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="grid gap-4 sm:grid-cols-4 sm:gap-0">
                  {flow.map((step, index) => {
                    const complete = index <= activeIndex;
                    const current = index === activeIndex;
                    return (
                      <li key={step.status} className="relative flex gap-3 sm:flex-col sm:gap-3">
                        <div className="flex flex-col items-center sm:w-full sm:flex-row">
                          <span
                            className={cn(
                              'z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition',
                              complete
                                ? 'border-ink bg-ink text-white'
                                : 'border-ink/15 bg-white text-ink-muted'
                            )}
                          >
                            {complete && !current ? <Check className="h-4 w-4" /> : index + 1}
                          </span>
                          {index < flow.length - 1 ? (
                            <span
                              className={cn(
                                'h-full w-px flex-1 sm:h-px sm:w-full',
                                index < activeIndex ? 'bg-ink' : 'bg-ink/10'
                              )}
                            />
                          ) : null}
                        </div>
                        <div className="pb-2 sm:pt-3">
                          <p className={cn('text-sm font-semibold', complete ? 'text-ink' : 'text-ink-muted')}>
                            {step.label}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-5 text-ink-muted">{step.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            <section className="rounded-3xl border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4 sm:px-7">
                <h2 className="font-display text-xl font-bold">Items</h2>
                <span className="text-xs text-ink-muted">
                  {order.items.reduce((total, item) => total + item.quantity, 0)} in total
                </span>
              </div>
              <ul className="divide-y divide-ink/5 px-5 sm:px-7">
                {order.items.map((item) => (
                  <li key={item.id} className="flex gap-4 py-4 sm:py-5">
                    <Link
                      to={item.slug ? `/product/${item.slug}` : '/shop'}
                      className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-paper-100"
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-ink-muted/40">
                          <ShoppingBag className="h-6 w-6" />
                        </span>
                      )}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {item.slug ? (
                            <Link
                              to={`/product/${item.slug}`}
                              className="line-clamp-2 text-sm font-semibold leading-snug transition hover:text-accent-dark"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.title}</p>
                          )}
                          <p className="mt-1 text-xs text-ink-muted">
                            {item.size ? `Size ${item.size} · ` : ''}Qty {item.quantity}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                      <p className="mt-auto pt-2 text-[11px] text-ink-muted">
                        {formatCurrency(item.price)} each
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-ink/10 bg-white p-5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  <MapPin className="h-4 w-4 text-accent-dark" /> Shipping address
                </p>
                <p className="mt-3 text-sm font-semibold">{order.customerName}</p>
                <p className="mt-1 text-sm leading-6 text-ink-muted">
                  {order.address}
                  <br />
                  {order.city}
                  {order.postalCode ? `, ${order.postalCode}` : ''}
                  <br />
                  {order.country}
                </p>
                <p className="mt-2 text-xs text-ink-muted">
                  {order.phone} · {order.email}
                </p>
              </section>

              <section className="rounded-2xl border border-ink/10 bg-white p-5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  {order.paymentMethod === 'cod' ? (
                    <Truck className="h-4 w-4 text-accent-dark" />
                  ) : (
                    <CreditCard className="h-4 w-4 text-accent-dark" />
                  )}
                  Payment method
                </p>
                <p className="mt-3 text-sm font-semibold">
                  {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card on delivery'}
                </p>
                <p className="mt-1 text-sm leading-6 text-ink-muted">
                  Payment is collected when your order is delivered. No online payment is required.
                </p>
                {order.notes ? (
                  <div className="mt-3 rounded-xl bg-paper-100 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Your note
                    </p>
                    <p className="mt-1 text-xs leading-5 text-ink-muted">{order.notes}</p>
                  </div>
                ) : null}
              </section>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-ink/10 bg-white">
              <div className="border-b border-ink/10 px-6 py-5">
                <h2 className="font-display text-lg font-bold">Summary</h2>
              </div>
              <div className="px-6 py-5">
                <dl className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="font-semibold">{formatCurrency(order.subtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Shipping</dt>
                    <dd className="font-semibold">
                      {order.shipping === 0 ? (
                        <span className="text-success">Free</span>
                      ) : (
                        formatCurrency(order.shipping)
                      )}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-ink/10 pt-3">
                    <dt className="font-semibold">Total</dt>
                    <dd className="font-display text-2xl font-bold">{formatCurrency(order.total)}</dd>
                  </div>
                </dl>

                <div className="mt-5 grid gap-2">
                  <Link to="/account/orders" className={buttonClasses({ variant: 'outline', size: 'md' })}>
                    All my orders <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link to="/shop" className={buttonClasses({ size: 'md' })}>
                    Continue shopping <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-paper-100 px-5 py-4 text-xs leading-6 text-ink-muted">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <HelpCircle className="h-4 w-4 text-accent-dark" /> Need help with this order?
              </p>
              <p className="mt-1">
                Email{' '}
                <a href="mailto:hello@dinemarket.com" className="font-medium text-ink underline underline-offset-2">
                  hello@dinemarket.com
                </a>{' '}
                or{' '}
                <Link to="/contact" className="font-medium text-ink underline underline-offset-2">
                  send us a message
                </Link>
                . Please include your order number.
              </p>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white px-5 py-4 text-[11px] text-ink-muted">
              <p className="flex items-center justify-between gap-3">
                <span>Order number</span>
                <span className="font-semibold text-ink">{order.orderNumber}</span>
              </p>
              <p className="mt-2 flex items-center justify-between gap-3">
                <span>Status</span>
                <span className="font-semibold text-ink">{orderStatusConfig(order.status).label}</span>
              </p>
              <p className="mt-2 flex items-center justify-between gap-3">
                <span>Placed</span>
                <span className="font-semibold text-ink">{formatDateTime(order.createdAt)}</span>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
