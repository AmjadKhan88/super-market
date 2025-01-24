export const FREE_SHIPPING_THRESHOLD = 150;
export const SHIPPING_FEE = 9.99;

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);

export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const discountPercent = (price, comparePrice) => {
  if (!comparePrice || Number(comparePrice) <= Number(price)) return 0;
  return Math.round(((Number(comparePrice) - Number(price)) / Number(comparePrice)) * 100);
};

export const titleCase = (value = '') =>
  String(value)
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());

export const genderLabel = (gender) =>
  ({ women: 'Women', men: 'Men', kids: 'Kids', unisex: 'Unisex' })[gender] || titleCase(gender);

export const genderPath = (gender) =>
  gender === 'women' || gender === 'men' || gender === 'kids' ? `/shop/${gender}` : '/shop';

export const ORDER_STATUS = {
  pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  processing: { label: 'Processing', className: 'bg-sky-100 text-sky-800 border-sky-200' },
  shipped: { label: 'Shipped', className: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  delivered: { label: 'Delivered', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Cancelled', className: 'bg-rose-100 text-rose-800 border-rose-200' },
};

export const orderStatusConfig = (status) =>
  ORDER_STATUS[status] || { label: titleCase(status || 'Unknown'), className: 'bg-gray-100 text-gray-700 border-gray-200' };

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'DM';
