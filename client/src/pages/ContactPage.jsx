import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { selectUser } from '@/features/auth/authSlice';
import { useContact } from '@/hooks/useMisc';
import { cn } from '@/utils/cn';

const emptyForm = { name: '', email: '', subject: '', message: '' };

const channels = [
  {
    Icon: Mail,
    title: 'Email us',
    value: 'hello@dinemarket.com',
    href: 'mailto:hello@dinemarket.com',
    description: 'We reply within one business day.',
  },
  {
    Icon: Phone,
    title: 'Call or WhatsApp',
    value: '+92 300 123 4567',
    href: 'tel:+923001234567',
    description: 'Monday to Saturday, 10am–6pm PKT.',
  },
  {
    Icon: MapPin,
    title: 'Visit the studio',
    value: '24-C, Gulberg III, Lahore',
    description: 'By appointment — we would love to meet you.',
  },
  {
    Icon: Clock,
    title: 'Support hours',
    value: 'Mon–Sat · 10am–6pm',
    description: 'Orders are dispatched Monday to Friday.',
  },
];

export default function ContactPage() {
  const user = useSelector(selectUser);
  const contact = useContact();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Contact Us — Dine Market';
  }, []);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      name: current.name || user?.name || '',
      email: current.email || user?.email || '',
    }));
  }, [user?.name, user?.email]);

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (contact.isPending) return;

    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (form.subject.trim().length < 3) next.subject = 'Please add a short subject';
    if (form.message.trim().length < 10) next.message = 'Please tell us a little more (at least 10 characters)';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    contact.mutate(
      {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      },
      {
        onSuccess: () => {
          setSent(true);
          setForm({ ...emptyForm, name: user?.name || '', email: user?.email || '' });
        },
      }
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk"
        description="A question about sizing, an order update, or just want to say hello? We are a small team and we read every message."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <section className="container-page py-8 sm:py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-12">
          <div className="space-y-4">
            <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-6">
              <p className="eyebrow">Ways to reach us</p>
              <h2 className="mt-2 font-display text-2xl font-bold">Real people, real replies</h2>
              <ul className="mt-5 space-y-4">
                {channels.map(({ Icon, title, value, href, description }) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                        {title}
                      </p>
                      {href ? (
                        <a href={href} className="text-sm font-semibold transition hover:text-accent-dark">
                          {value}
                        </a>
                      ) : (
                        <p className="text-sm font-semibold">{value}</p>
                      )}
                      <p className="mt-0.5 text-xs leading-5 text-ink-muted">{description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-ink p-6 text-white">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                <Sparkles className="h-4 w-4" /> Before you write
              </p>
              <p className="mt-3 text-sm leading-6 text-white/60">
                Looking for an order update? Your confirmation email includes a tracking link as soon
                as your parcel leaves the studio. You can also view the live status in your account.
              </p>
              <Link to="/account/orders" className={buttonClasses({ variant: 'accent', size: 'sm', className: 'mt-4' })}>
                Track my order <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-paper-100 p-5 text-xs leading-6 text-ink-muted">
              <p className="font-semibold text-ink">Quick answers</p>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <Link to="/shipping-returns" className="underline underline-offset-2 hover:text-ink">
                    Shipping times & return policy
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-ink">
                    How we handle your data
                  </Link>
                </li>
                <li>
                  <Link to="/shop" className="underline underline-offset-2 hover:text-ink">
                    Browse the latest collection
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-8">
            {sent ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-bold">Message sent — thank you</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
                  We have received your note and will reply within one business day. A confirmation has
                  been sent to your inbox.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <Link to="/shop" className={buttonClasses({ size: 'md' })}>
                    Keep shopping <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className={buttonClasses({ variant: 'outline', size: 'md' })}
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-bold">Send us a message</h2>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Fill in the form and we will get back to you within one business day.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
                  <div>
                    <label htmlFor="contactName" className="field-label">
                      Your name
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={update('name')}
                      placeholder="Ayesha Khan"
                      aria-invalid={Boolean(errors.name)}
                      className={cn('input', errors.name && 'border-danger/60 focus:border-danger')}
                    />
                    {errors.name ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.name}</p> : null}
                  </div>

                  <div>
                    <label htmlFor="contactEmail" className="field-label">
                      Email address
                    </label>
                    <input
                      id="contactEmail"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={update('email')}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={cn('input', errors.email && 'border-danger/60 focus:border-danger')}
                    />
                    {errors.email ? <p className="mt-1.5 text-xs font-medium text-danger">{errors.email}</p> : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="contactSubject" className="field-label">
                      Subject
                    </label>
                    <input
                      id="contactSubject"
                      type="text"
                      value={form.subject}
                      onChange={update('subject')}
                      placeholder="Order #, sizing, collaboration…"
                      aria-invalid={Boolean(errors.subject)}
                      className={cn('input', errors.subject && 'border-danger/60 focus:border-danger')}
                    />
                    {errors.subject ? (
                      <p className="mt-1.5 text-xs font-medium text-danger">{errors.subject}</p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="contactMessage" className="field-label">
                      Message
                    </label>
                    <textarea
                      id="contactMessage"
                      rows={6}
                      maxLength={3000}
                      value={form.message}
                      onChange={update('message')}
                      placeholder="Tell us how we can help…"
                      aria-invalid={Boolean(errors.message)}
                      className={cn('textarea', errors.message && 'border-danger/60 focus:border-danger')}
                    />
                    <div className="mt-1 flex items-center justify-between gap-3">
                      {errors.message ? (
                        <p className="text-xs font-medium text-danger">{errors.message}</p>
                      ) : (
                        <span />
                      )}
                      <span className="text-[11px] text-ink-muted">{form.message.length}/3000</span>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={contact.isPending}
                      className={buttonClasses({ size: 'lg', className: 'w-full sm:w-auto' })}
                    >
                      {contact.isPending ? (
                        <>
                          <Spinner className="h-4 w-4" /> Sending…
                        </>
                      ) : (
                        <>
                          Send message <Send className="h-4 w-4" />
                        </>
                      )}
                    </button>
                    <p className="mt-3 text-[11px] leading-5 text-ink-muted">
                      By sending this message you agree to our{' '}
                      <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-ink">
                        privacy policy
                      </Link>
                      . We never share your details.
                    </p>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
