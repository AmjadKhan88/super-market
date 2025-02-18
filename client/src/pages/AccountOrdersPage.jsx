import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Package,
  PackageSearch,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import AccountNav from '@/components/account/AccountNav';
import EmptyState from '@/components/ui/EmptyState';
import StatusBadge from '@/components/ui/StatusBadge';
import { buttonClasses } from '@/components/ui/Button';
import { useMyOrders } from '@/hooks/useOrders';
import { formatCurrency, formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

const filters = [
  { value: 'all', label: 'All orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

function OrderSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="h-4 w-32 rounded bg-paper-200" />
        <div className="h-6 w-20 rounded-full bg-paper-200" />
      </div>
      <div className="mt-5 flex gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-20 w-16 rounded-xl bg-paper-200" />
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <div className="h-4 w-24 rounded bg-paper-200" />
        <div className="h-9 w-28 rounded-full bg-paper-200" />
      </div>
    </div>
  );
}

export default function AccountOrdersPage() {
  const { data, isLoading, isError, refetch } = useMyOrders();
  const orders = useMemo(() => data?.data || [], [data]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    document.title = 'My Orders — Dine Market';
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter((order) => order.status === filter);
  const activeOrders = orders.filter((order) => !['delivered', 'cancelled'].includes(order.status));
  const totalSpent = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((total, order) => total + Number(order.total || 0), 0);

  const stats = [
    { label: 'Orders placed', value: orders.length, Icon: Package },
    { label: 'In progress', value: activeOrders.length, Icon: Truck },
    { label: 'Lifetime spend', value: formatCurrency(totalSpent), Icon: ShoppingBag },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title="Order history"
        description="Track every order, revisit past purchases and find the details you need."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'My orders' }]}
      >
        <Link to="/shop" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          Continue shopping <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </PageHeader>

      <section className="container-page py-8 sm:py-10 lg:py-12">
        <div className="flex flex-col gap-6 border-b border-ink/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <AccountNav />
          <p className="text-xs text-ink-muted">
            Need something changed? Visit an order or{' '}
            <Link to="/contact" className="font-semibold text-ink underline underline-offset-2">
              contact us
            </Link>
            .
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {stats.map(({ label, value, Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  {label}
                </p>
                <p className="mt-0.5 text-sm font-bold">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {filters.map((option) => {
            const count =
              option.value === 'all'
                ? orders.length
                : orders.filter((order) => order.status === option.value).length;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition',
                  filter === option.value
                    ? 'border-ink bg-ink text-white'
                    : 'border-ink/15 bg-white text-ink-muted hover:border-ink hover:text-ink'
                )}
              >
                {option.label}
                <span className={cn('tabular-nums', filter === option.value ? 'text-white/60' : 'text-ink-muted/60')}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => <OrderSkeleton key={index} />)
          ) : isError ? (
            <EmptyState
              icon={PackageSearch}
              title="We couldn't load your orders"
              description="Please check your connection and try again."
              actionLabel="Try again"
              onAction={() => refetch()}
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Package}
              title={orders.length === 0 ? 'No orders yet' : `No ${filter} orders`}
              description={
                orders.length === 0
                  ? 'When you place your first order, you will be able to track it here from dispatch to delivery.'
                  : 'Try a different status filter to see your other orders.'
              }
              actionLabel={orders.length === 0 ? 'Start shopping' : undefined}
              actionTo={orders.length === 0 ? '/shop' : undefined}
              onAction={orders.length > 0 ? () => setFilter('all') : undefined}
            />
          ) : (
            filtered.map((order) => {
              const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);
              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-3xl border border-ink/10 bg-white transition hover:shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 bg-paper-50 px-5 py-3.5 sm:px-6">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="text-sm font-bold">{order.orderNumber}</p>
                      <p className="text-xs text-ink-muted">Placed {formatDate(order.createdAt)}</p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-3">
                        {order.items.slice(0, 3).map((item) => (
                          <span
                            key={item.id}
                            className="h-16 w-14 overflow-hidden rounded-xl border-2 border-white bg-paper-100"
                            title={item.title}
                          >
                            {item.image ? (
                              <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                            ) : (
                              <span className="flex h-full items-center justify-center text-ink-muted/40">
                                <ShoppingBag className="h-4 w-4" />
                              </span>
                            )}
                          </span>
                        ))}
                        {order.items.length > 3 ? (
                          <span className="flex h-16 w-14 items-center justify-center rounded-xl border-2 border-white bg-paper-200 text-xs font-bold text-ink-muted">
                            +{order.items.length - 3}
                          </span>
                        ) : null}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">
                          {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
                        </p>
                        <p className="mt-0.5 line-clamp-1 max-w-[260px] text-xs text-ink-muted">
                          {order.items.map((item) => item.title).join(', ')}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                          Deliver to {order.city} · {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Card on delivery'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">Total</p>
                        <p className="text-base font-bold">{formatCurrency(order.total)}</p>
                      </div>
                      <Link
                        to={`/order/${order.id}`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-white transition hover:bg-ink-soft"
                      >
                        View details <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl bg-paper-100 px-6 py-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-display text-lg font-bold">Every order, packed with care</p>
            <p className="mt-1 text-sm text-ink-muted">
              Free shipping over $150 and easy 30-day returns on every purchase.
            </p>
          </div>
          <Link to="/shop" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            Discover new arrivals <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
