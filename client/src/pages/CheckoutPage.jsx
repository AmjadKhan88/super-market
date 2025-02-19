import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Lock,
  MapPin,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/layout/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { selectUser } from '@/features/auth/authSlice';
import { clearCart, selectCartItems, selectCartSubtotal } from '@/features/cart/cartSlice';
import { useCreateOrder } from '@/hooks/useOrders';
import { getErrorMessage } from '@/api/client';
import { cn } from '@/utils/cn';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatCurrency } from '@/utils/format';

const steps = ['Bag', 'Details', 'Confirmation'];

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'Pakistan',
};

const paymentOptions = [
  {
    value: 'cod',
    Icon: Banknote,
    title: 'Cash on delivery',
    description: 'Pay in cash when your order arrives at your door.',
  },
  {
    value: 'card',
    Icon: CreditCard,
    title: 'Card on delivery',
    description: 'Our courier will bring a secure card terminal when they deliver.',
  },
];

function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs font-medium text-danger">{children}</p>;
}

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const createOrder = useCreateOrder();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes] = useState('');

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  useEffect(() => {
    document.title = 'Checkout — Dine Market';
  }, []);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      fullName: current.fullName || user?.name || '',
      email: current.email || user?.email || '',
    }));
  }, [user?.name, user?.email]);

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number';
    }
    if (form.address.trim().length < 5) next.address = 'Please enter your street address';
    if (form.city.trim().length < 2) next.city = 'Please enter your city';
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (createOrder.isPending) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please check the highlighted fields');
      return;
    }

    createOrder.mutate(
      {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          size: item.size || null,
        })),
        shipping: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim() || 'Pakistan',
        },
        paymentMethod,
        notes: notes.trim(),
      },
      {
        onSuccess: (response) => {
          dispatch(clearCart());
          toast.success(response.message || 'Order placed');
          navigate(`/order/${response.data.id}?placed=1`, { replace: true });
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, 'We could not place your order'));
        },
      }
    );
  };

  if (items.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow="Checkout"
          title="Your bag is empty"
          breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Checkout' }]}
        />
        <div className="container-page py-14">
          <EmptyState
            icon={ShoppingBag}
            title="Nothing to check out yet"
            description="Browse the collection and add a few pieces to your bag first."
            actionLabel="Start shopping"
            actionTo="/shop"
            className="mx-auto max-w-2xl"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title="Almost yours"
        description="Add your delivery details, choose how you would like to pay and we will take it from there."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Your bag', to: '/cart' }, { label: 'Checkout' }]}
      >
        <div className="hidden items-center gap-2 text-xs text-ink-muted sm:flex">
          <Lock className="h-4 w-4 text-accent-dark" /> Secure, encrypted checkout
        </div>
      </PageHeader>

      <div className="border-b border-ink/10 bg-white/60">
        <div className="container-page flex items-center gap-2 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center gap-2">
              {index > 0 ? <span className="h-px w-6 bg-ink/15 sm:w-10" /> : null}
              <span
                className={cn(
                  'flex items-center gap-2',
                  index <= 1 ? 'text-ink' : 'text-ink-muted/60'
                )}
              >
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full text-[10px]',
                    index < 1
                      ? 'bg-ink text-white'
                      : index === 1
                        ? 'bg-accent text-ink'
                        : 'border border-ink/15 text-ink-muted'
                  )}
                >
                  {index < 1 ? <Check className="h-3 w-3" /> : index + 1}
                </span>
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>

      <section className="container-page py-8 sm:py-10 lg:py-12">
        <Link
          to="/cart"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to your bag
        </Link>

        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] lg:gap-12">
          <div className="space-y-6">
            <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
              <div className="mb-6 flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
                  1
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold">Contact & shipping</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Where should we send your order and updates?
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="field-label">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={update('fullName')}
                    placeholder="Ayesha Khan"
                    aria-invalid={Boolean(errors.fullName)}
                    className={cn('input', errors.fullName && 'border-danger/60 focus:border-danger')}
                  />
                  <FieldError>{errors.fullName}</FieldError>
                </div>

                <div>
                  <label htmlFor="email" className="field-label">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={cn('input', errors.email && 'border-danger/60 focus:border-danger')}
                  />
                  <FieldError>{errors.email}</FieldError>
                </div>

                <div>
                  <label htmlFor="phone" className="field-label">
                    Phone number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={update('phone')}
                    placeholder="+92 300 123 4567"
                    aria-invalid={Boolean(errors.phone)}
                    className={cn('input', errors.phone && 'border-danger/60 focus:border-danger')}
                  />
                  <FieldError>{errors.phone}</FieldError>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className="field-label">
                    Street address
                  </label>
                  <input
                    id="address"
                    type="text"
                    autoComplete="street-address"
                    value={form.address}
                    onChange={update('address')}
                    placeholder="House 24, Street 8, Gulberg III"
                    aria-invalid={Boolean(errors.address)}
                    className={cn('input', errors.address && 'border-danger/60 focus:border-danger')}
                  />
                  <FieldError>{errors.address}</FieldError>
                </div>

                <div>
                  <label htmlFor="city" className="field-label">
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={update('city')}
                    placeholder="Lahore"
                    aria-invalid={Boolean(errors.city)}
                    className={cn('input', errors.city && 'border-danger/60 focus:border-danger')}
                  />
                  <FieldError>{errors.city}</FieldError>
                </div>

                <div>
                  <label htmlFor="postalCode" className="field-label">
                    Postal code <span className="normal-case tracking-normal text-ink-muted/70">(optional)</span>
                  </label>
                  <input
                    id="postalCode"
                    type="text"
                    autoComplete="postal-code"
                    value={form.postalCode}
                    onChange={update('postalCode')}
                    placeholder="54000"
                    className="input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="country" className="field-label">
                    Country
                  </label>
                  <input
                    id="country"
                    type="text"
                    autoComplete="country-name"
                    value={form.country}
                    onChange={update('country')}
                    className="input"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-paper-100 px-4 py-3 text-xs text-ink-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" />
                We deliver across Pakistan. Orders placed before 2pm are usually dispatched the same
                business day.
              </div>
            </section>

            <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
                  2
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold">Payment method</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    No online payment gateway needed — pay when your order arrives.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {paymentOptions.map(({ value, Icon, title, description }) => (
                  <label
                    key={value}
                    className={cn(
                      'relative flex cursor-pointer flex-col gap-3 rounded-2xl border p-4 transition',
                      paymentMethod === value
                        ? 'border-ink bg-paper-50 shadow-sm'
                        : 'border-ink/15 bg-white hover:border-ink/40'
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={value}
                      checked={paymentMethod === value}
                      onChange={() => setPaymentMethod(value)}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full',
                          paymentMethod === value ? 'bg-ink text-white' : 'bg-paper-100 text-ink-muted'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-full border transition',
                          paymentMethod === value
                            ? 'border-ink bg-ink text-white'
                            : 'border-ink/20 bg-white'
                        )}
                      >
                        {paymentMethod === value ? <Check className="h-3 w-3" /> : null}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-ink-muted">{description}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="mt-5">
                <label htmlFor="notes" className="field-label">
                  Order notes <span className="normal-case tracking-normal text-ink-muted/70">(optional)</span>
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Delivery instructions, gift note, or anything else we should know…"
                  className="textarea"
                />
                <p className="mt-1 text-right text-[11px] text-ink-muted">{notes.length}/500</p>
              </div>
            </section>
          </div>

          <aside>
            <div className="sticky top-28 overflow-hidden rounded-3xl border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 bg-paper-50 px-6 py-5">
                <h2 className="font-display text-xl font-bold">Your order</h2>
                <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold text-white">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="max-h-[320px] overflow-y-auto px-6 py-4">
                <ul className="divide-y divide-ink/5">
                  {items.map((item) => (
                    <li key={`${item.productId}-${item.size || 'one'}`} className="flex gap-3 py-3.5 first:pt-0">
                      <Link
                        to={`/product/${item.slug}`}
                        className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-paper-100"
                      >
                        {item.image ? (
                          <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                        ) : null}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-semibold leading-snug">{item.title}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {item.size ? `Size ${item.size} · ` : ''}Qty {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-ink/10 px-6 py-5">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">Shipping</dt>
                    <dd className="font-semibold">
                      {shipping === 0 ? <span className="text-success">Free</span> : formatCurrency(shipping)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-ink/10 pt-3">
                    <dt className="font-semibold">Total</dt>
                    <dd className="font-display text-2xl font-bold">{formatCurrency(total)}</dd>
                  </div>
                </dl>

                {shipping > 0 ? (
                  <p className="mt-2 text-[11px] text-ink-muted">
                    <Truck className="mr-1 inline h-3.5 w-3.5 text-accent-dark" />
                    Add {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={createOrder.isPending}
                  className={buttonClasses({ size: 'lg', className: 'mt-5 w-full' })}
                >
                  {createOrder.isPending ? (
                    <>
                      <Spinner className="h-4 w-4" /> Placing order…
                    </>
                  ) : (
                    <>
                      Place order <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-[11px] leading-5 text-ink-muted">
                  By placing your order you agree to our{' '}
                  <Link to="/terms" className="underline underline-offset-2 hover:text-ink">
                    terms
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-ink">
                    privacy policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-paper-100 px-5 py-4 text-[11px] leading-5 text-ink-muted">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Truck className="h-4 w-4 text-accent-dark" /> Free shipping over $150
              </p>
              <p className="mt-1">Easy 30-day returns. Questions? We reply within one business day.</p>
            </div>
          </aside>
        </form>
      </section>
    </>
  );
}
