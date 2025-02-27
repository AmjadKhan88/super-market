import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ImageOff,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useAdminProducts, useDeleteProduct } from '@/hooks/useAdmin';
import { formatCurrency, genderLabel } from '@/utils/format';
import { cn } from '@/utils/cn';

const statusOptions = [
  { value: '', label: 'All products' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const params = {
    page,
    limit: 10,
    sort: 'newest',
    ...(search ? { search } : {}),
    ...(status ? { isActive: status === 'active' ? 'true' : 'false' } : {}),
  };

  const { data, isLoading, isFetching, isError, refetch } = useAdminProducts(params);
  const deleteProduct = useDeleteProduct();

  const products = data?.data || [];
  const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };

  useEffect(() => {
    document.title = 'Products — Dine Market Admin';
  }, []);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = (updates = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === '' || value === null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteProduct.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Products</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {pagination.total} {pagination.total === 1 ? 'product' : 'products'} in your catalogue
          </p>
        </div>
        <Link to="/admin/products/new" className={buttonClasses({ size: 'md' })}>
          <Plus className="h-4 w-4" /> Add product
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
              placeholder="Search products…"
              aria-label="Search products"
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
              aria-label="Filter by status"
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
                <div className="h-14 w-11 rounded-lg bg-paper-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-48 rounded bg-paper-200" />
                  <div className="h-3 w-24 rounded bg-paper-200" />
                </div>
                <div className="h-3 w-16 rounded bg-paper-200" />
                <div className="h-8 w-20 rounded-full bg-paper-200" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="p-6">
            <EmptyState
              icon={AlertTriangle}
              title="Could not load products"
              description="Please try again or check that the server is running."
              actionLabel="Retry"
              onAction={() => refetch()}
              className="border-none bg-transparent"
            />
          </div>
        ) : products.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Package}
              title={search || status ? 'No products match' : 'No products yet'}
              description={
                search || status
                  ? 'Try a different search term or clear the filters.'
                  : 'Add your first product and it will appear on the storefront immediately.'
              }
              actionLabel={search || status ? 'Clear filters' : 'Add product'}
              onAction={search || status ? () => setSearchParams({}, { replace: true }) : undefined}
              actionTo={!search && !status ? '/admin/products/new' : undefined}
              className="border-none bg-transparent"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="transition hover:bg-paper-50">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-paper-100">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-ink-muted/40">
                              <ImageOff className="h-4 w-4" />
                            </span>
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate text-sm font-semibold">{product.title}</p>
                          <p className="mt-0.5 text-[11px] text-ink-muted">DM-{String(product.id).padStart(4, '0')}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-sm">{product.category}</p>
                      <p className="text-[11px] text-ink-muted">{genderLabel(product.gender)}</p>
                    </td>
                    <td>
                      <p className="text-sm font-semibold">{formatCurrency(product.price)}</p>
                      {product.comparePrice ? (
                        <p className="text-[11px] text-ink-muted line-through">
                          {formatCurrency(product.comparePrice)}
                        </p>
                      ) : null}
                    </td>
                    <td>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                          product.stock === 0
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : product.stock <= 5
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        )}
                      >
                        {product.stock} in stock
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                            product.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-gray-200 bg-gray-100 text-gray-600'
                          )}
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              product.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                            )}
                          />
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                        {product.featured ? (
                          <span className="rounded-full border border-accent-dark/20 bg-accent/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-dark">
                            Featured
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-paper-100 hover:text-ink"
                          aria-label={`Edit ${product.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-red-50 hover:text-danger"
                          aria-label={`Delete ${product.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {deleteTarget ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="absolute inset-0 cursor-default bg-ink/50 backdrop-blur-[2px]"
            aria-label="Close dialog"
          />
          <div role="dialog" aria-modal="true" className="relative w-full max-w-md animate-fade-up rounded-3xl bg-white p-6 shadow-soft">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-danger">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold">Delete this product?</h2>
                <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                  <strong className="text-ink">{deleteTarget.title}</strong> will be removed from the
                  storefront. Past orders that include it will keep their records. This cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={buttonClasses({ variant: 'outline', size: 'sm' })}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteProduct.isPending}
                className={buttonClasses({ variant: 'danger', size: 'sm' })}
              >
                {deleteProduct.isPending ? <Spinner className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                Delete product
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
