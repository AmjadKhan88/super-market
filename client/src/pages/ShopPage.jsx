import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import Button from '@/components/ui/Button';
import { useProductFilters, useProducts } from '@/hooks/useProducts';
import { GENDER_OPTIONS, SORT_OPTIONS } from '@/utils/constants';
import { formatCurrency, genderLabel } from '@/utils/format';
import { cn } from '@/utils/cn';

const VALID_GENDERS = ['women', 'men', 'kids'];

function FilterControls({
  meta,
  gender,
  category,
  minPrice,
  maxPrice,
  onSale,
  inStock,
  onCategoryChange,
  onToggleSale,
  onToggleStock,
  onPriceApply,
  onClear,
}) {
  const [minDraft, setMinDraft] = useState(minPrice ?? '');
  const [maxDraft, setMaxDraft] = useState(maxPrice ?? '');

  useEffect(() => {
    setMinDraft(minPrice ?? '');
    setMaxDraft(maxPrice ?? '');
  }, [minPrice, maxPrice]);

  const genderLinks = GENDER_OPTIONS.filter((option) => option.value !== 'unisex');

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          Department
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/shop"
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              !gender
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-white text-ink hover:border-ink'
            )}
          >
            All
          </Link>
          {genderLinks.map((option) => (
            <Link
              key={option.value}
              to={`/shop/${option.value}`}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                gender === option.value
                  ? 'border-ink bg-ink text-white'
                  : 'border-ink/15 bg-white text-ink hover:border-ink'
              )}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          Category
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onCategoryChange(undefined)}
            className={cn(
              'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition',
              !category ? 'bg-paper-100 font-semibold text-ink' : 'text-ink-muted hover:bg-paper-100 hover:text-ink'
            )}
          >
            <span>All categories</span>
          </button>
          {(meta?.categories || []).map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onCategoryChange(category === item.name ? undefined : item.name)}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition',
                category === item.name
                  ? 'bg-paper-100 font-semibold text-ink'
                  : 'text-ink-muted hover:bg-paper-100 hover:text-ink'
              )}
            >
              <span>{item.name}</span>
              <span className="text-xs tabular-nums text-ink-muted/70">{item.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          Price
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onPriceApply(minDraft, maxDraft);
          }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">
                $
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={minDraft}
                onChange={(event) => setMinDraft(event.target.value)}
                placeholder="Min"
                aria-label="Minimum price"
                className="h-10 w-full rounded-lg border border-ink/15 bg-white pl-7 pr-2 text-sm outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-ink/5"
              />
            </div>
            <span className="h-px w-3 bg-ink/20" />
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">
                $
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={maxDraft}
                onChange={(event) => setMaxDraft(event.target.value)}
                placeholder="Max"
                aria-label="Maximum price"
                className="h-10 w-full rounded-lg border border-ink/15 bg-white pl-7 pr-2 text-sm outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-ink/5"
              />
            </div>
          </div>
          <Button type="submit" variant="outline" size="sm" className="w-full">
            Apply price
          </Button>
        </form>
        {meta?.priceRange ? (
          <p className="mt-2 text-[11px] text-ink-muted">
            Collection range: {formatCurrency(meta.priceRange.min)} – {formatCurrency(meta.priceRange.max)}
          </p>
        ) : null}
      </div>

      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          Availability
        </p>
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={onSale}
              onChange={(event) => onToggleSale(event.target.checked)}
              className="h-4 w-4 rounded border-ink/25 accent-ink"
            />
            On sale only
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(event) => onToggleStock(event.target.checked)}
              className="h-4 w-4 rounded border-ink/25 accent-ink"
            />
            In stock only
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={onClear}
        className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted underline underline-offset-4 transition hover:text-ink"
      >
        Clear all filters
      </button>
    </div>
  );
}

export default function ShopPage() {
  const { gender: genderParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const gender = VALID_GENDERS.includes(genderParam) ? genderParam : undefined;

  const category = searchParams.get('category') || '';
  const sortParam = searchParams.get('sort') || 'featured';
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : 'featured';
  const search = searchParams.get('search')?.trim() || '';
  const onSale = searchParams.get('onSale') === 'true';
  const inStock = searchParams.get('inStock') === 'true';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    setFiltersOpen(false);
  }, [gender]);

  useEffect(() => {
    if (!filtersOpen) return undefined;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setFiltersOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filtersOpen]);

  const params = useMemo(() => {
    const next = { page, limit: 12, sort };
    if (gender) next.gender = gender;
    if (category) next.category = category;
    if (search) next.search = search;
    if (onSale) next.onSale = true;
    if (inStock) next.inStock = true;
    if (minPrice !== '') next.minPrice = minPrice;
    if (maxPrice !== '') next.maxPrice = maxPrice;
    return next;
  }, [page, sort, gender, category, search, onSale, inStock, minPrice, maxPrice]);

  const productsQuery = useProducts(params);
  const filtersQuery = useProductFilters(gender);

  const products = productsQuery.data?.data || [];
  const pagination = productsQuery.data?.pagination || { page: 1, total: 0, totalPages: 1 };
  const meta = filtersQuery.data?.data;

  const updateParams = (updates = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === false) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchInput('');
    const next = new URLSearchParams();
    if (sort !== 'featured') next.set('sort', sort);
    setSearchParams(next, { replace: true });
  };

  const activeFilters = [
    search ? { key: 'search', label: `“${search}”`, clear: { search: undefined } } : null,
    category ? { key: 'category', label: category, clear: { category: undefined } } : null,
    minPrice !== '' || maxPrice !== ''
      ? {
          key: 'price',
          label:
            minPrice !== '' && maxPrice !== ''
              ? `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`
              : minPrice !== ''
                ? `From ${formatCurrency(minPrice)}`
                : `Up to ${formatCurrency(maxPrice)}`,
          clear: { minPrice: undefined, maxPrice: undefined },
        }
      : null,
    onSale ? { key: 'onSale', label: 'On sale', clear: { onSale: undefined } } : null,
    inStock ? { key: 'inStock', label: 'In stock', clear: { inStock: undefined } } : null,
  ].filter(Boolean);

  const title = gender ? `${genderLabel(gender)}'s collection` : 'The full collection';
  const description = gender
    ? `Elevated everyday pieces for ${genderLabel(gender).toLowerCase()} — thoughtfully made and easy to style.`
    : 'Every piece in one place. Filter by department, category and price to find your next favourite.';

  const filterProps = {
    meta,
    gender,
    category,
    minPrice,
    maxPrice,
    onSale,
    inStock,
    onCategoryChange: (value) => updateParams({ category: value }),
    onToggleSale: (value) => updateParams({ onSale: value ? 'true' : undefined }),
    onToggleStock: (value) => updateParams({ inStock: value ? 'true' : undefined }),
    onPriceApply: (min, max) => {
      const nextMin = Number(min);
      const nextMax = Number(max);
      const safeMin = min !== '' && Number.isFinite(nextMin) ? String(Math.max(0, nextMin)) : undefined;
      const safeMax = max !== '' && Number.isFinite(nextMax) ? String(Math.max(0, nextMax)) : undefined;
      updateParams({ minPrice: safeMin, maxPrice: safeMax });
    },
    onClear: clearFilters,
  };

  useEffect(() => {
    document.title = gender
      ? `${genderLabel(gender)}'s Collection — Dine Market`
      : 'Shop All — Dine Market';
  }, [gender]);

  return (
    <>
      <PageHeader
        eyebrow="Shop"
        title={title}
        description={description}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Shop', to: gender ? '/shop' : undefined },
          ...(gender ? [{ label: genderLabel(gender) }] : []),
        ]}
      >
        <div className="hidden items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-xs text-ink-muted sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-dark" />
          {pagination.total} {pagination.total === 1 ? 'piece' : 'pieces'} available
        </div>
      </PageHeader>

      <section className="container-page py-8 sm:py-10 lg:py-12">
        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-ink/10 bg-white p-5">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Filters</h2>
                <SlidersHorizontal className="h-4 w-4 text-ink-muted" />
              </div>
              <FilterControls {...filterProps} />
            </div>
          </aside>

          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  updateParams({ search: searchInput.trim() || undefined });
                }}
                className="relative flex-1"
              >
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search the collection…"
                  aria-label="Search products"
                  className="input h-11 pl-11 pr-10"
                />
                {searchInput ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateParams({ search: undefined });
                    }}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition hover:bg-paper-100 hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </form>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-sm font-semibold transition hover:border-ink lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {activeFilters.length > 0 ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">
                      {activeFilters.length}
                    </span>
                  ) : null}
                </button>

                <div className="relative">
                  <select
                    value={sort}
                    onChange={(event) => updateParams({ sort: event.target.value })}
                    aria-label="Sort products"
                    className="select h-11 min-w-[160px] pr-9 text-sm"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {activeFilters.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {activeFilters.map((filter) => (
                  <span
                    key={filter.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white py-1.5 pl-3 pr-2 text-xs font-medium"
                  >
                    {filter.label}
                    <button
                      type="button"
                      onClick={() => updateParams(filter.clear)}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-ink-muted transition hover:bg-paper-100 hover:text-ink"
                      aria-label={`Remove ${filter.label} filter`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                  Clear all
                </button>
              </div>
            ) : null}

            <div className="mt-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
              <p className="text-xs text-ink-muted">
                {productsQuery.isFetching && !productsQuery.isLoading
                  ? 'Updating results…'
                  : pagination.total > 0
                    ? `Showing ${(pagination.page - 1) * pagination.limit + 1}–${Math.min(
                        pagination.page * pagination.limit,
                        pagination.total
                      )} of ${pagination.total} pieces`
                    : 'No pieces found'}
              </p>
              <span className="hidden text-[11px] uppercase tracking-[0.14em] text-ink-muted sm:block">
                {SORT_OPTIONS.find((option) => option.value === sort)?.label}
              </span>
            </div>

            {productsQuery.isLoading ? (
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 xl:grid-cols-3">
                {Array.from({ length: 9 }).map((_, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </div>
            ) : productsQuery.isError ? (
              <EmptyState
                icon={PackageSearch}
                title="We couldn't load the collection"
                description="Please check your connection and try again."
                actionLabel="Try again"
                onAction={() => productsQuery.refetch()}
                className="mt-8"
              />
            ) : products.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title="Nothing matched those filters"
                description="Try widening your price range or clearing a few filters to see more pieces."
                actionLabel="Clear filters"
                onAction={clearFilters}
                className="mt-8"
              />
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    className="animate-fade-up"
                  />
                ))}
              </div>
            )}

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onChange={(nextPage) => {
                updateParams({ page: nextPage });
                window.scrollTo({ top: 140, behavior: 'smooth' });
              }}
              className="mt-12"
            />

            <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl bg-paper-100 px-6 py-7 text-center sm:flex-row sm:text-left">
              <div>
                <p className="font-display text-xl font-bold">Can&apos;t find what you&apos;re looking for?</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Tell us what you have in mind — our team is happy to help.
                </p>
              </div>
              <Link to="/contact" className="btn-outline btn-sm shrink-0">
                Talk to us <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div
        className={cn(
          'fixed inset-0 z-[70] lg:hidden',
          filtersOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!filtersOpen}
      >
        <div
          onClick={() => setFiltersOpen(false)}
          className={cn(
            'absolute inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity duration-300',
            filtersOpen ? 'opacity-100' : 'opacity-0'
          )}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
          className={cn(
            'absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-paper shadow-2xl transition-transform duration-300 ease-out',
            filtersOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h2 className="font-display text-lg font-bold">Filters</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-ink/5"
              aria-label="Close filters"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <FilterControls {...filterProps} />
          </div>

          <div className="border-t border-ink/10 bg-white px-5 py-4">
            <Button className="w-full" onClick={() => setFiltersOpen(false)}>
              View {pagination.total} {pagination.total === 1 ? 'piece' : 'pieces'}
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}
