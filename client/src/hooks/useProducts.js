import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchProduct, fetchProductFilters, fetchProducts } from '@/api/products';

export const productKeys = {
  all: ['products'],
  list: (params) => ['products', 'list', params],
  detail: (slug) => ['products', 'detail', slug],
  filters: (gender) => ['products', 'filters', gender || 'all'],
  featured: (limit) => ['products', 'featured', limit],
};

export function useProducts(params = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => fetchProducts(params),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useProduct(slug) {
  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: () => fetchProduct(slug),
    enabled: Boolean(slug),
    staleTime: 60 * 1000,
  });
}

export function useFeaturedProducts(limit = 8) {
  const params = { featured: true, limit, sort: 'featured' };
  return useQuery({
    queryKey: productKeys.featured(limit),
    queryFn: () => fetchProducts(params),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductFilters(gender) {
  return useQuery({
    queryKey: productKeys.filters(gender),
    queryFn: () => fetchProductFilters(gender),
    staleTime: 5 * 60 * 1000,
  });
}
