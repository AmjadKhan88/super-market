import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Eye,
  Image as ImageIcon,
  Link2,
  Package,
  Plus,
  Save,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageLoader from '@/components/ui/PageLoader';
import EmptyState from '@/components/ui/EmptyState';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import {
  useAdminProduct,
  useCreateProduct,
  useUpdateProduct,
  useUploadImages,
} from '@/hooks/useAdmin';
import { getErrorMessage } from '@/api/client';
import { cn } from '@/utils/cn';
import { CATEGORY_SUGGESTIONS, GENDER_OPTIONS } from '@/utils/constants';
import { discountPercent, formatCurrency } from '@/utils/format';

const emptyForm = {
  title: '',
  description: '',
  category: '',
  gender: 'women',
  price: '',
  comparePrice: '',
  stock: '',
  images: [],
  sizes: [],
  colors: [],
  featured: false,
  isActive: true,
  rating: '',
  reviewCount: '',
};

const sizePresets = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
const colorPresets = ['Black', 'White', 'Sand', 'Cream', 'Olive', 'Navy', 'Brown'];

function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs font-medium text-danger">{children}</p>;
}

function SectionCard({ title, description, children, className }) {
  return (
    <section className={cn('rounded-2xl border border-ink/10 bg-white p-5 sm:p-6', className)}>
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {description ? <p className="mt-0.5 text-xs leading-5 text-ink-muted">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const productQuery = useAdminProduct(id);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const uploadImages = useUploadImages();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sizeDraft, setSizeDraft] = useState('');
  const [colorDraft, setColorDraft] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const mutation = isEdit ? updateProduct : createProduct;
  const existing = productQuery.data?.data;
  const discount = discountPercent(Number(form.price) || 0, Number(form.comparePrice) || 0);

  useEffect(() => {
    document.title = isEdit ? 'Edit Product — Dine Market Admin' : 'Add Product — Dine Market Admin';
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit || !existing) return;
    setForm({
      title: existing.title || '',
      description: existing.description || '',
      category: existing.category || '',
      gender: existing.gender || 'women',
      price: String(existing.price ?? ''),
      comparePrice: existing.comparePrice != null ? String(existing.comparePrice) : '',
      stock: String(existing.stock ?? ''),
      images: existing.images || [],
      sizes: existing.sizes || [],
      colors: existing.colors || [],
      featured: Boolean(existing.featured),
      isActive: existing.isActive !== false,
      rating: String(existing.rating ?? ''),
      reviewCount: String(existing.reviewCount ?? ''),
    });
  }, [isEdit, existing]);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const addImage = (url) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!/^(https?:\/\/|\/)/i.test(trimmed)) {
      toast.error('Enter a valid image URL starting with http(s):// or /');
      return;
    }
    setForm((current) => ({
      ...current,
      images: [...current.images, trimmed].slice(0, 8),
    }));
    setErrors((current) => ({ ...current, images: undefined }));
  };

  const handleImageFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (form.images.length + files.length > 8) {
      toast.error('You can add up to 8 images per product');
      return;
    }
    const oversized = files.find((file) => file.size > 5 * 1024 * 1024);
    if (oversized) {
      toast.error('Each image must be 5 MB or smaller');
      return;
    }

    try {
      const response = await uploadImages.mutateAsync({ files, type: 'product' });
      const urls = response.data.files.map((file) => file.url);
      setForm((current) => ({
        ...current,
        images: [...current.images, ...urls].slice(0, 8),
      }));
      setErrors((current) => ({ ...current, images: undefined }));
      toast.success(`${urls.length} image${urls.length === 1 ? '' : 's'} uploaded`);
    } catch {
      // useUploadImages already surfaces the error.
    }
  };

  const removeImage = (url) => {
    setForm((current) => ({ ...current, images: current.images.filter((image) => image !== url) }));
  };

  const makeCover = (url) => {
    setForm((current) => ({
      ...current,
      images: [url, ...current.images.filter((image) => image !== url)],
    }));
  };

  const addSize = (size) => {
    const trimmed = String(size).trim();
    if (!trimmed) return;
    setForm((current) =>
      current.sizes.includes(trimmed) ? current : { ...current, sizes: [...current.sizes, trimmed] }
    );
    setSizeDraft('');
  };

  const removeSize = (size) => {
    setForm((current) => ({ ...current, sizes: current.sizes.filter((value) => value !== size) }));
  };

  const addColor = (color) => {
    const trimmed = String(color).trim();
    if (!trimmed) return;
    setForm((current) =>
      current.colors.includes(trimmed) ? current : { ...current, colors: [...current.colors, trimmed] }
    );
    setColorDraft('');
  };

  const removeColor = (color) => {
    setForm((current) => ({ ...current, colors: current.colors.filter((value) => value !== color) }));
  };

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 3) next.title = 'Title must be at least 3 characters';
    if (form.description.trim().length < 10) next.description = 'Description must be at least 10 characters';
    if (form.category.trim().length < 2) next.category = 'Add a category';

    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) next.price = 'Enter a price greater than 0';

    if (form.comparePrice !== '') {
      const compare = Number(form.comparePrice);
      if (!Number.isFinite(compare) || compare <= price) {
        next.comparePrice = 'Compare-at price must be higher than the selling price';
      }
    }

    const stock = Number(form.stock);
    if (!Number.isInteger(stock) || stock < 0) next.stock = 'Stock must be a whole number of 0 or more';

    const rating = Number(form.rating || 0);
    if (rating < 0 || rating > 5) next.rating = 'Rating must be between 0 and 5';

    const reviewCount = Number(form.reviewCount || 0);
    if (!Number.isInteger(reviewCount) || reviewCount < 0) {
      next.reviewCount = 'Review count must be a whole number';
    }

    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mutation.isPending || uploadImages.isPending) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please check the highlighted fields');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      gender: form.gender,
      price: Number(form.price),
      comparePrice: form.comparePrice === '' ? null : Number(form.comparePrice),
      stock: Number(form.stock),
      images: form.images,
      sizes: form.sizes,
      colors: form.colors,
      featured: form.featured,
      isActive: form.isActive,
      rating: form.rating === '' ? 0 : Number(form.rating),
      reviewCount: form.reviewCount === '' ? 0 : Number(form.reviewCount),
    };

    const options = {
      onSuccess: () => navigate('/admin/products', { replace: true }),
    };

    if (isEdit) {
      updateProduct.mutate({ id, ...payload }, options);
    } else {
      createProduct.mutate(payload, options);
    }
  };

  if (isEdit && productQuery.isLoading) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white">
        <PageLoader label="Loading product" />
      </div>
    );
  }

  if (isEdit && (productQuery.isError || !existing)) {
    return (
      <EmptyState
        icon={Package}
        title="Product not found"
        description="This product may have been deleted or the link is incorrect."
        actionLabel="Back to products"
        actionTo="/admin/products"
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="pb-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Products
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
            {isEdit ? 'Edit product' : 'Add a new product'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {isEdit
              ? 'Update the details, pricing and visibility of this piece.'
              : 'Fill in the details below to publish a new piece to the storefront.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEdit && existing?.slug ? (
            <Link
              to={`/product/${existing.slug}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              <Eye className="h-3.5 w-3.5" /> View live
            </Link>
          ) : null}
          <Link to="/admin/products" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
            Cancel
          </Link>
          <button
            type="submit"
            disabled={mutation.isPending || uploadImages.isPending}
            className={buttonClasses({ size: 'sm' })}
          >
            {mutation.isPending ? <Spinner className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {isEdit ? 'Save changes' : 'Publish product'}
          </button>
        </div>
      </div>

      {mutation.isError ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {getErrorMessage(mutation.error, 'We could not save this product. Please try again.')}
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.65fr)]">
        <div className="space-y-5">
          <SectionCard title="Basic information" description="The name and story customers will see.">
            <div className="space-y-4">
              <div>
                <label htmlFor="productTitle" className="field-label">
                  Product title
                </label>
                <input
                  id="productTitle"
                  type="text"
                  value={form.title}
                  onChange={update('title')}
                  placeholder="e.g. Relaxed Linen Shirt"
                  aria-invalid={Boolean(errors.title)}
                  className={cn('input', errors.title && 'border-danger/60 focus:border-danger')}
                />
                <FieldError>{errors.title}</FieldError>
                {isEdit && existing?.slug ? (
                  <p className="mt-1.5 text-[11px] text-ink-muted">
                    Storefront URL: <span className="text-ink">/product/{existing.slug}</span>
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="productDescription" className="field-label">
                  Description
                </label>
                <textarea
                  id="productDescription"
                  rows={6}
                  value={form.description}
                  onChange={update('description')}
                  placeholder="Describe the fit, feel and details of this piece…"
                  aria-invalid={Boolean(errors.description)}
                  className={cn('textarea', errors.description && 'border-danger/60 focus:border-danger')}
                />
                <div className="mt-1 flex items-center justify-between">
                  <FieldError>{errors.description}</FieldError>
                  <span className="ml-auto text-[11px] text-ink-muted">{form.description.length}/5000</span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="productCategory" className="field-label">
                    Category
                  </label>
                  <input
                    id="productCategory"
                    type="text"
                    list="category-suggestions"
                    value={form.category}
                    onChange={update('category')}
                    placeholder="e.g. Tops"
                    aria-invalid={Boolean(errors.category)}
                    className={cn('input', errors.category && 'border-danger/60 focus:border-danger')}
                  />
                  <datalist id="category-suggestions">
                    {CATEGORY_SUGGESTIONS.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                  <FieldError>{errors.category}</FieldError>
                </div>

                <div>
                  <label htmlFor="productGender" className="field-label">
                    Department
                  </label>
                  <select
                    id="productGender"
                    value={form.gender}
                    onChange={update('gender')}
                    className="select"
                  >
                    {GENDER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Gallery"
            description="The first image is used as the cover across the storefront. Up to 8 images."
          >
            <div
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') fileInputRef.current?.click();
              }}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/15 bg-paper-50 px-5 py-8 text-center transition hover:border-ink/40 hover:bg-paper-100',
                uploadImages.isPending && 'pointer-events-none opacity-70'
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-accent-dark shadow-sm">
                {uploadImages.isPending ? <Spinner className="h-5 w-5" /> : <UploadCloud className="h-5 w-5" />}
              </span>
              <p className="mt-3 text-sm font-semibold">
                {uploadImages.isPending ? 'Uploading images…' : 'Click to upload images'}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                JPG, PNG, WEBP or AVIF · up to 5 MB each · max 8 images
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                multiple
                onChange={handleImageFiles}
                className="hidden"
              />
            </div>
            <FieldError>{errors.images}</FieldError>

            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="…or paste an image URL"
                  className="admin-input pl-10"
                  aria-label="Image URL"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  addImage(imageUrl);
                  setImageUrl('');
                }}
                className={buttonClasses({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>

            {form.images.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-ink/10 bg-paper-100"
                  >
                    <img src={image} alt="" className="h-full w-full object-cover" />
                    {index === 0 ? (
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makeCover(image)}
                        className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink opacity-0 shadow-sm transition group-hover:opacity-100"
                      >
                        Make cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(image)}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition hover:bg-danger hover:text-white"
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-paper-100 px-4 py-3 text-[11px] text-ink-muted">
                <ImageIcon className="h-4 w-4 shrink-0 text-accent-dark" />
                No images yet. Products without images show a placeholder on the storefront.
              </div>
            )}
          </SectionCard>

          <SectionCard title="Sizes & colours" description="Help customers find the right fit and shade.">
            <div>
              <label htmlFor="sizeDraft" className="field-label">
                Sizes
              </label>
              <div className="flex flex-wrap gap-2">
                {sizePresets.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => addSize(size)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                      form.sizes.includes(size)
                        ? 'border-ink bg-ink text-white'
                        : 'border-ink/15 bg-white text-ink-muted hover:border-ink hover:text-ink'
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  id="sizeDraft"
                  type="text"
                  value={sizeDraft}
                  onChange={(event) => setSizeDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ',') {
                      event.preventDefault();
                      addSize(sizeDraft);
                    }
                  }}
                  placeholder="Add a custom size"
                  className="admin-input"
                />
                <button
                  type="button"
                  onClick={() => addSize(sizeDraft)}
                  className={buttonClasses({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {form.sizes.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {form.sizes.map((size) => (
                    <span
                      key={size}
                      className="inline-flex items-center gap-1 rounded-full bg-paper-100 py-1 pl-2.5 pr-1 text-[11px] font-medium"
                    >
                      {size}
                      <button
                        type="button"
                        onClick={() => removeSize(size)}
                        className="flex h-4 w-4 items-center justify-center rounded-full text-ink-muted hover:bg-white hover:text-ink"
                        aria-label={`Remove size ${size}`}
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-6">
              <label htmlFor="colorDraft" className="field-label">
                Colours
              </label>
              <div className="flex flex-wrap gap-2">
                {colorPresets.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => addColor(color)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                      form.colors.includes(color)
                        ? 'border-ink bg-ink text-white'
                        : 'border-ink/15 bg-white text-ink-muted hover:border-ink hover:text-ink'
                    )}
                  >
                    {color}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  id="colorDraft"
                  type="text"
                  value={colorDraft}
                  onChange={(event) => setColorDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ',') {
                      event.preventDefault();
                      addColor(colorDraft);
                    }
                  }}
                  placeholder="Add a custom colour"
                  className="admin-input"
                />
                <button
                  type="button"
                  onClick={() => addColor(colorDraft)}
                  className={buttonClasses({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {form.colors.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {form.colors.map((color) => (
                    <span
                      key={color}
                      className="inline-flex items-center gap-1 rounded-full bg-paper-100 py-1 pl-2.5 pr-1 text-[11px] font-medium"
                    >
                      {color}
                      <button
                        type="button"
                        onClick={() => removeColor(color)}
                        className="flex h-4 w-4 items-center justify-center rounded-full text-ink-muted hover:bg-white hover:text-ink"
                        aria-label={`Remove colour ${color}`}
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Pricing" description="Set the selling price and optional compare-at price.">
            <div className="space-y-4">
              <div>
                <label htmlFor="productPrice" className="field-label">
                  Selling price (USD)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
                    $
                  </span>
                  <input
                    id="productPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={update('price')}
                    placeholder="0.00"
                    aria-invalid={Boolean(errors.price)}
                    className={cn('input pl-8', errors.price && 'border-danger/60 focus:border-danger')}
                  />
                </div>
                <FieldError>{errors.price}</FieldError>
              </div>

              <div>
                <label htmlFor="productComparePrice" className="field-label">
                  Compare-at price <span className="normal-case tracking-normal text-ink-muted/70">(optional)</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
                    $
                  </span>
                  <input
                    id="productComparePrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.comparePrice}
                    onChange={update('comparePrice')}
                    placeholder="0.00"
                    aria-invalid={Boolean(errors.comparePrice)}
                    className={cn('input pl-8', errors.comparePrice && 'border-danger/60 focus:border-danger')}
                  />
                </div>
                <FieldError>{errors.comparePrice}</FieldError>
                {discount > 0 ? (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-1 text-[11px] font-semibold text-accent-dark">
                    <Check className="h-3 w-3" /> Customers see {discount}% off
                  </p>
                ) : null}
              </div>

              {Number(form.price) > 0 ? (
                <div className="rounded-xl bg-paper-100 px-4 py-3 text-xs text-ink-muted">
                  Storefront price preview:{' '}
                  <strong className="text-ink">{formatCurrency(form.price)}</strong>
                  {Number(form.comparePrice) > Number(form.price) ? (
                    <span className="ml-1.5 line-through">{formatCurrency(form.comparePrice)}</span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard title="Inventory" description="Keep stock accurate to avoid overselling.">
            <div>
              <label htmlFor="productStock" className="field-label">
                Units in stock
              </label>
              <input
                id="productStock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={update('stock')}
                placeholder="0"
                aria-invalid={Boolean(errors.stock)}
                className={cn('input', errors.stock && 'border-danger/60 focus:border-danger')}
              />
              <FieldError>{errors.stock}</FieldError>
              <p className="mt-2 text-[11px] leading-5 text-ink-muted">
                Stock is reduced automatically when an order is placed. At 0 the piece shows as sold out.
              </p>
            </div>
          </SectionCard>

          <SectionCard title="Visibility" description="Control how this product appears in the store.">
            <div className="space-y-2.5">
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition',
                  form.isActive ? 'border-ink/20 bg-paper-50' : 'border-ink/10 bg-white'
                )}
              >
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={update('isActive')}
                  className="mt-1 h-4 w-4 rounded border-ink/25 accent-ink"
                />
                <div>
                  <p className="text-sm font-semibold">Active on storefront</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-ink-muted">
                    Inactive products are hidden from shoppers but kept in your catalogue.
                  </p>
                </div>
              </label>

              <label
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition',
                  form.featured ? 'border-ink/20 bg-paper-50' : 'border-ink/10 bg-white'
                )}
              >
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={update('featured')}
                  className="mt-1 h-4 w-4 rounded border-ink/25 accent-ink"
                />
                <div>
                  <p className="text-sm font-semibold">Featured piece</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-ink-muted">
                    Featured products appear in the homepage edit and rank higher in collections.
                  </p>
                </div>
              </label>
            </div>
          </SectionCard>

          <SectionCard title="Display rating" description="Optional social proof shown on the product card.">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="productRating" className="field-label">
                  Rating (0–5)
                </label>
                <div className="relative">
                  <Star className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-accent-dark" />
                  <input
                    id="productRating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={update('rating')}
                    placeholder="0"
                    aria-invalid={Boolean(errors.rating)}
                    className={cn('admin-input pl-8', errors.rating && 'border-danger/60')}
                  />
                </div>
                <FieldError>{errors.rating}</FieldError>
              </div>
              <div>
                <label htmlFor="productReviews" className="field-label">
                  Reviews
                </label>
                <input
                  id="productReviews"
                  type="number"
                  min="0"
                  step="1"
                  value={form.reviewCount}
                  onChange={update('reviewCount')}
                  placeholder="0"
                  aria-invalid={Boolean(errors.reviewCount)}
                  className={cn('admin-input', errors.reviewCount && 'border-danger/60')}
                />
                <FieldError>{errors.reviewCount}</FieldError>
              </div>
            </div>
          </SectionCard>

          <div className="rounded-2xl bg-ink p-5 text-white">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Package className="h-4 w-4 text-accent" /> Ready to publish?
            </p>
            <p className="mt-2 text-xs leading-5 text-white/55">
              {form.isActive
                ? 'This product will be visible on the storefront as soon as you save.'
                : 'This product will be saved as inactive and hidden from shoppers.'}
            </p>
            <button
              type="submit"
              disabled={mutation.isPending || uploadImages.isPending}
              className={buttonClasses({ variant: 'accent', size: 'md', className: 'mt-4 w-full' })}
            >
              {mutation.isPending ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {isEdit ? 'Save changes' : 'Publish product'}
            </button>
            <Link
              to="/admin/products"
              className="mt-2 flex items-center justify-center gap-1 text-[11px] text-white/45 transition hover:text-white"
            >
              Back to products <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
