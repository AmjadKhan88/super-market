export const parseBooleanQuery = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (['true', '1', 'yes'].includes(String(value).toLowerCase())) return true;
  if (['false', '0', 'no'].includes(String(value).toLowerCase())) return false;
  return undefined;
};

export function parseProductFilters(query = {}) {
  const gender = ['women', 'men', 'kids', 'unisex'].includes(query.gender) ? query.gender : undefined;
  return {
    page: Number(query.page) || 1,
    limit: Number(query.limit) || 12,
    sort: query.sort || 'featured',
    search: typeof query.search === 'string' ? query.search.trim() : '',
    gender,
    category: typeof query.category === 'string' && query.category.trim() ? query.category.trim() : undefined,
    featured: parseBooleanQuery(query.featured),
    onSale: parseBooleanQuery(query.onSale) === true,
    inStock: parseBooleanQuery(query.inStock) === true,
    minPrice:
      query.minPrice !== undefined && query.minPrice !== '' && !Number.isNaN(Number(query.minPrice))
        ? Number(query.minPrice)
        : undefined,
    maxPrice:
      query.maxPrice !== undefined && query.maxPrice !== '' && !Number.isNaN(Number(query.maxPrice))
        ? Number(query.maxPrice)
        : undefined,
  };
}
