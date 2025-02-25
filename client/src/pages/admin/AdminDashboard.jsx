import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  DollarSign,
  ExternalLink,
  Package,
  Plus,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import { buttonClasses } from '@/components/ui/Button';
import { selectUser } from '@/features/auth/authSlice';
import { useAdminStats } from '@/hooks/useAdmin';
import { formatCurrency, formatDate, titleCase } from '@/utils/format';
import { cn } from '@/utils/cn';

const monthLabel = (value) => {
  const date = new Date(`${value}-01T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-US', { month: 'short' });
};

export default function AdminDashboard() {
  const user = useSelector(selectUser);
  const { data, isLoading, isError, refetch } = useAdminStats();
  const stats = data?.data;

  useEffect(() => {
    document.title = 'Admin Dashboard — Dine Market';
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-24 animate-pulse rounded-3xl bg-white" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="h-80 animate-pulse rounded-2xl bg-white" />
          <div className="h-80 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="Dashboard unavailable"
        description="We could not load your store statistics. Please try again."
        actionLabel="Try again"
        onAction={() => refetch()}
      />
    );
  }

  const { totals, recentOrders = [], lowStock = [], monthlySales = [], topProducts = [] } = stats;
  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const maxRevenue = Math.max(...monthlySales.map((month) => Number(month.revenue) || 0), 1);
  const monthTotal = monthlySales.reduce((sum, month) => sum + Number(month.revenue || 0), 0);

  const cards = [
    {
      label: 'Total revenue',
      value: formatCurrency(totals.revenue),
      caption: 'Across all non-cancelled orders',
      Icon: DollarSign,
      accent: 'bg-sage text-success',
    },
    {
      label: 'Orders',
      value: totals.orders,
      caption: `${totals.pendingOrders} waiting to be processed`,
      Icon: ShoppingCart,
      accent: 'bg-cream text-accent-dark',
      to: '/admin/orders',
    },
    {
      label: 'Customers',
      value: totals.customers,
      caption: `${totals.subscribers} newsletter subscribers`,
      Icon: Users,
      accent: 'bg-sky text-ink',
    },
    {
      label: 'Active products',
      value: totals.products,
      caption: 'Live on the storefront',
      Icon: Package,
      accent: 'bg-blush text-ink',
      to: '/admin/products',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-ink/10 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="eyebrow">Store overview</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            {greeting}, {firstName}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
            <CalendarDays className="h-3.5 w-3.5" />
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
            <span className="text-ink/20">·</span>
            Here is how your store is doing today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            <ExternalLink className="h-3.5 w-3.5" /> View store
          </Link>
          <Link to="/admin/products/new" className={buttonClasses({ size: 'sm' })}>
            <Plus className="h-3.5 w-3.5" /> Add product
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, caption, Icon, accent, to }) => {
          const inner = (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {label}
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                    {value}
                  </p>
                </div>
                <span className={cn('flex h-10 w-10 items-center justify-center rounded-full', accent)}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-[11px] text-ink-muted">{caption}</p>
            </>
          );

          return to ? (
            <Link
              key={label}
              to={to}
              className="rounded-2xl border border-ink/10 bg-white p-5 transition hover:border-ink/30 hover:shadow-card"
            >
              {inner}
            </Link>
          ) : (
            <div key={label} className="rounded-2xl border border-ink/10 bg-white p-5">
              {inner}
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">Sales overview</h2>
                <p className="mt-0.5 text-xs text-ink-muted">Revenue for the last six months</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-bold">{formatCurrency(monthTotal)}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">Period total</p>
              </div>
            </div>

            {monthTotal === 0 ? (
              <div className="mt-8 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 text-center">
                <TrendingUp className="h-6 w-6 text-ink-muted/50" />
                <p className="mt-2 text-sm font-medium">No sales data yet</p>
                <p className="text-xs text-ink-muted">Revenue will appear here after your first order.</p>
              </div>
            ) : (
              <div className="mt-7">
                <div className="flex h-44 items-end gap-2 sm:gap-3">
                  {monthlySales.map((month) => {
                    const height = Math.max(5, (Number(month.revenue) / maxRevenue) * 100);
                    return (
                      <div key={month.month} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <div className="relative flex w-full flex-1 items-end">
                          <div
                            className="w-full rounded-t-lg bg-gradient-to-t from-ink to-ink-soft transition-all duration-500 group-hover:from-accent-dark group-hover:to-accent"
                            style={{ height: `${height}%` }}
                            title={`${monthLabel(month.month)}: ${formatCurrency(month.revenue)} · ${month.orders} orders`}
                          />
                        </div>
                        <span className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                          {monthLabel(month.month)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-ink/10 pt-4 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">Best month</p>
                    <p className="mt-0.5 text-sm font-bold">
                      {formatCurrency(maxRevenue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">Orders</p>
                    <p className="mt-0.5 text-sm font-bold">
                      {monthlySales.reduce((sum, month) => sum + Number(month.orders || 0), 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">Avg. order</p>
                    <p className="mt-0.5 text-sm font-bold">
                      {formatCurrency(
                        totals.orders > 0 ? Number(totals.revenue) / Number(totals.orders) : 0
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-white">
            <div className="flex items-center justify-between px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-lg font-bold">Recent orders</h2>
                <p className="mt-0.5 text-xs text-ink-muted">The latest activity from your storefront</p>
              </div>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted transition hover:text-ink"
              >
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="border-t border-ink/5 px-6 py-10 text-center text-sm text-ink-muted">
                No orders yet. Share your store to get things moving.
              </div>
            ) : (
              <ul className="divide-y divide-ink/5 border-t border-ink/5">
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <Link
                      to={`/admin/orders?search=${encodeURIComponent(order.orderNumber)}`}
                      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 transition hover:bg-paper-50 sm:px-6"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold">{order.orderNumber}</p>
                        <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                          {order.customerName} · {order.email}
                        </p>
                      </div>
                      <div className="hidden text-right sm:block">
                        <p className="text-xs font-semibold">{formatCurrency(order.total)}</p>
                        <p className="mt-0.5 text-[10px] text-ink-muted">{formatDate(order.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-ink-muted sm:hidden">
                          {formatCurrency(order.total)}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-ink/10 bg-white">
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-bold">Low stock</h2>
                <p className="mt-0.5 text-xs text-ink-muted">Five units or fewer</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
            </div>

            {lowStock.length === 0 ? (
              <p className="border-t border-ink/5 px-5 py-8 text-center text-xs text-ink-muted">
                All products are well stocked. Nice work.
              </p>
            ) : (
              <ul className="divide-y divide-ink/5 border-t border-ink/5">
                {lowStock.map((product) => (
                  <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-paper-100">
                      {product.image ? (
                        <img src={product.image} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{product.title}</p>
                      <p
                        className={cn(
                          'mt-0.5 text-[10px] font-semibold',
                          product.stock === 0 ? 'text-danger' : 'text-amber-600'
                        )}
                      >
                        {product.stock === 0 ? 'Out of stock' : `${product.stock} remaining`}
                      </p>
                    </div>
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="text-[10px] font-semibold text-ink-muted underline underline-offset-2 hover:text-ink"
                    >
                      Restock
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-white">
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-bold">Top products</h2>
                <p className="mt-0.5 text-xs text-ink-muted">By units sold</p>
              </div>
              <TrendingUp className="h-4 w-4 text-accent-dark" />
            </div>

            {topProducts.length === 0 ? (
              <p className="border-t border-ink/5 px-5 py-8 text-center text-xs text-ink-muted">
                Product performance will appear after your first orders.
              </p>
            ) : (
              <ol className="divide-y divide-ink/5 border-t border-ink/5">
                {topProducts.map((product, index) => (
                  <li key={`${product.title}-${index}`} className="flex items-center gap-3 px-5 py-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper-100 text-[10px] font-bold text-ink-muted">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{product.title}</p>
                      <p className="mt-0.5 text-[10px] text-ink-muted">{product.units} units sold</p>
                    </div>
                    <span className="text-[11px] font-semibold">{formatCurrency(product.revenue)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-2xl bg-ink p-5 text-white">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Store snapshot
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="font-display text-2xl font-bold">{totals.orders}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Total orders</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{totals.subscribers}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Subscribers</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{totals.customers}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Customers</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{totals.pendingOrders}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Pending</p>
              </div>
            </div>
            <Link to="/admin/orders" className={buttonClasses({ variant: 'accent', size: 'sm', className: 'mt-5 w-full' })}>
              Process orders <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
