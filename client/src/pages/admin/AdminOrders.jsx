import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import StatusBadge from '@/components/ui/StatusBadge';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useAdmin';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';
import { cn } from '@/utils/cn';

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const statusOptions = [
  { value: '', label: 'All statuses' },
  ...statuses.map((status) => ({
    value: status,
    label: status.charAt(0).toUpperCase() + status.slice(1),
  })),
];

const paymentLabel = (method) => (method === 'cod' ? 'Cash on delivery' : 'Card on delivery');

export default function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalStatus, setModalStatus] = useState('');

  const params = {
    page,
    limit: 12,
    ...(search ? { search } : {}),
    ...(status ? { status } : {}),
  };

  const { data, isLoading, isFetching, isError, refetch } = useAdminOrders(params);
  const updateStatus = useUpdateOrderStatus();

  const orders = data?.data || [];
  const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };

  useEffect(() => {
    document.title = 'Orders — Dine Market Admin';
  }, []);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    if (!selectedOrder) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedOrder(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedOrder]);

  const updateParams = (updates = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === '' || value === null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const openOrder = (order) => {
    setSelectedOrder(order);
    setModalStatus(order.status);
  };

  const handleStatusChange = (order, nextStatus) => {
    if (!nextStatus || nextStatus === order.status) return;
    updateStatus.mutate(
      { id: order.id, status: nextStatus },
      {
        onSuccess: (response) => {
          setSelectedOrder((current) =>
            current && current.id === order.id ? response.data : current
          );
          setModalStatus(response.data.status);
        },
      }
    );
  };

  const andUpdateModal = () => {
    if (selectedOrder) handleStatusChange(selectedOrder, modalStatus);
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Orders</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {pagination.total} {pagination.total === 1 ? 'order' : 'orders'} · update fulfilment as you go
          </p>
        </div>
        <Link to="/shop" target="_blank" rel="noreferrer" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          <ShoppingCart className="h-3.5 w-3.5" /> Visit storefront
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateParams({ search: searchInput.trim() || undefined });
            }}
            className="relative w-full sm:max-w-xs"
          >
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search order #, name or email…"
              aria-label="Search orders"
              className="admin-input pl-10 pr-9"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParams({ search: undefined });
                }}
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition hover:bg-paper-100 hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </form>

          <div className="flex items-center gap-2">
            <select
              value={status}
              onChange={(event) => updateParams({ status: event.target.value || undefined })}
              aria-label="Filter orders by status"
              className="admin-input h-10 w-auto pr-8"
            >
              {statusOptions.map((option) => (
                <option key={option.value || 'all'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {(search || status) && (
              <button
                type="button"
                onClick={() => setSearchParams({}, { replace: true })}
                className="text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
              >
                Clear
              </button>
            )}
            {isFetching && !isLoading ? <Spinner className="h-4 w-4 text-ink-muted" /> : null}
          </div>
        </div>

        {isLoading ? (
          <div className="divide-y divide-ink/5">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-4 px-5 py-4">
                <div className="h-9 w-9 rounded-full bg-paper-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-36 rounded bg-paper-200" />
                  <div className="h-3 w-52 rounded bg-paper-200" />
                </div>
                <div className="h-8 w-24 rounded-full bg-paper-200" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="p-6">
            <EmptyState
              icon={AlertTriangle}
              title="Could not load orders"
              description="Please try again or check that the server is running."
              actionLabel="Retry"
              onAction={() => refetch()}
              className="border-none bg-transparent"
            />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ShoppingCart}
              title={search || status ? 'No orders match' : 'No orders yet'}
              description={
                search || status
                  ? 'Try a different search term or status filter.'
                  : 'New orders will appear here as soon as customers check out.'
              }
              actionLabel={search || status ? 'Clear filters' : 'View storefront'}
              onAction={search || status ? () => setSearchParams({}, { replace: true }) : undefined}
              actionTo={!search && !status ? '/shop' : undefined}
              className="border-none bg-transparent"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-right">View</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);
                  return (
                    <tr key={order.id} className="transition hover:bg-paper-50">
                      <td>
                        <p className="text-sm font-semibold">{order.orderNumber}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">{formatDate(order.createdAt)}</p>
                      </td>
                      <td>
                        <p className="text-sm font-medium">{order.customerName}</p>
                        <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-ink-muted">{order.email}</p>
                        <p className="text-[11px] text-ink-muted">{order.phone}</p>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {order.items.slice(0, 2).map((item) => (
                              <span
                                key={item.id}
                                className="h-8 w-7 overflow-hidden rounded-md border border-white bg-paper-100"
                              >
                                {item.image ? (
                                  <img src={item.image} alt="" className="h-full w-full object-cover" />
                                ) : null}
                              </span>
                            ))}
                          </div>
                          <span className="text-xs text-ink-muted">
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                          </span>
                        </div>
                      </td>
                      <td className="text-sm font-bold">{formatCurrency(order.total)}</td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                          <Truck className="h-3.5 w-3.5" /> {paymentLabel(order.paymentMethod)}
                        </span>
                      </td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(event) => handleStatusChange(order, event.target.value)}
                          disabled={updateStatus.isPending}
                          aria-label={`Update status for ${order.orderNumber}`}
                          className="admin-input h-8 w-auto py-1 text-xs"
                        >
                          {statuses.map((value) => (
                            <option key={value} value={value}>
                              {value.charAt(0).toUpperCase() + value.slice(1)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => openOrder(order)}
                            className="flex h-8 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 text-[11px] font-semibold transition hover:border-ink"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-ink/10 px-5 py-4 sm:flex-row">
          <p className="text-[11px] text-ink-muted">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={(nextPage) => updateParams({ page: nextPage })}
          />
        </div>
      </div>

      {selectedOrder ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <button
            type="button"
            onClick={() => setSelectedOrder(null)}
            className="absolute inset-0 cursor-default"
            aria-label="Close order details"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${selectedOrder.orderNumber}`}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-paper shadow-soft sm:rounded-3xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Order details
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <h2 className="font-display text-lg font-bold">{selectedOrder.orderNumber}</h2>
                  <StatusBadge status={selectedOrder.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-ink/5"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5 sm:px-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-ink/10 bg-white p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Customer
                  </p>
                  <p className="mt-2 text-sm font-semibold">{selectedOrder.customerName}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                    <Mail className="h-3.5 w-3.5" />
                    <a href={`mailto:${selectedOrder.email}`} className="hover:text-ink">
                      {selectedOrder.email}
                    </a>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                    <Phone className="h-3.5 w-3.5" />
                    <a href={`tel:${selectedOrder.phone}`} className="hover:text-ink">
                      {selectedOrder.phone}
                    </a>
                  </p>
                </div>

                <div className="rounded-2xl border border-ink/10 bg-white p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Shipping address
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-ink-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      {selectedOrder.address}
                      <br />
                      {selectedOrder.city}
                      {selectedOrder.postalCode ? `, ${selectedOrder.postalCode}` : ''}
                      <br />
                      {selectedOrder.country}
                    </span>
                  </p>
                  <p className="mt-2 text-[11px] text-ink-muted">
                    Placed {formatDateTime(selectedOrder.createdAt)}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
                <div className="border-b border-ink/10 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Items
                  </p>
                </div>
                <ul className="divide-y divide-ink/5">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                      <span className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-paper-100">
                        {item.image ? (
                          <img src={item.image} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {item.size ? `Size ${item.size} · ` : ''}Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-semibold">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <dl className="space-y-2 border-t border-ink/10 px-4 py-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd>{formatCurrency(selectedOrder.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Shipping</dt>
                    <dd>{selectedOrder.shipping === 0 ? 'Free' : formatCurrency(selectedOrder.shipping)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-ink/10 pt-2 text-sm">
                    <dt className="font-semibold">Total</dt>
                    <dd className="font-bold">{formatCurrency(selectedOrder.total)}</dd>
                  </div>
                </dl>
              </div>

              {selectedOrder.notes ? (
                <div className="rounded-2xl bg-paper-100 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Customer note
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-ink-muted">{selectedOrder.notes}</p>
                </div>
              ) : null}

              <div className="rounded-2xl border border-ink/10 bg-white p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  Fulfilment
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={modalStatus}
                    onChange={(event) => setModalStatus(event.target.value)}
                    aria-label="Order status"
                    className="admin-input h-10 flex-1"
                  >
                    {statuses.map((value) => (
                      <option key={value} value={value}>
                        {value.charAt(0).toUpperCase() + value.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={andUpdateModal}
                    disabled={
                      updateStatus.isPending || modalStatus === selectedOrder.status
                    }
                    className={buttonClasses({ size: 'md', className: 'shrink-0' })}
                  >
                    {updateStatus.isPending ? <Spinner className="h-4 w-4" /> : null}
                    Update status
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-ink-muted">
                  Payment method: {paymentLabel(selectedOrder.paymentMethod)}. Status changes are
                  reflected immediately in the customer&apos;s account.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
