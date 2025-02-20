import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, LifeBuoy, Mail } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { buttonClasses } from '@/components/ui/Button';

const pages = {
  shipping: {
    eyebrow: 'Customer care',
    title: 'Shipping & returns',
    description: 'Everything you need to know about getting your order and sending it back, if you need to.',
    breadcrumb: 'Shipping & returns',
    updated: 'December 2026',
    sections: [
      {
        id: 'dispatch',
        title: 'Dispatch & delivery',
        paragraphs: [
          'Orders placed before 2pm PKT on a business day are usually dispatched the same day. Orders placed after 2pm, on weekends or on public holidays are dispatched on the next business day.',
          'Once your parcel leaves our studio you will receive a confirmation email with tracking details. Delivery typically takes 2–4 business days within Pakistan, depending on your city.',
        ],
      },
      {
        id: 'costs',
        title: 'Shipping costs',
        paragraphs: [
          'Standard delivery is free for orders over $150. For orders below that threshold, a flat shipping fee of $9.99 applies.',
          'There are no hidden handling charges. The shipping cost shown at checkout is the final amount you will pay.',
        ],
      },
      {
        id: 'tracking',
        title: 'Tracking your order',
        paragraphs: [
          'You can follow your order from dispatch to delivery in your account. Every order has a live status: pending, processing, shipped, delivered or cancelled.',
        ],
        list: [
          'Sign in and open “My orders” to see the latest status.',
          'Use the tracking link in your dispatch email.',
          'Still unsure? Contact us with your order number and we will check for you.',
        ],
      },
      {
        id: 'returns',
        title: 'Returns & exchanges',
        paragraphs: [
          'We want you to love what you order. If something is not quite right, you have 30 days from delivery to return or exchange it.',
          'Items must be unworn, unwashed and in their original condition with all tags attached. For hygiene reasons, earrings and certain accessories may not be eligible for return.',
        ],
        list: [
          'Start a return by emailing hello@dinemarket.com with your order number.',
          'We will send you return instructions within one business day.',
          'Refunds are issued to the original payment method within 5–7 business days of inspection.',
          'Exchanges depend on stock availability; we will always offer a refund if your size is unavailable.',
        ],
      },
      {
        id: 'damaged',
        title: 'Damaged or incorrect items',
        paragraphs: [
          'Every order is checked by hand before it is packed, but things can occasionally go wrong in transit. If your order arrives damaged or incorrect, please contact us within 48 hours with a photo of the item and packaging.',
          'We will arrange a replacement or refund as quickly as possible, and cover any return shipping costs where the issue is on us.',
        ],
      },
      {
        id: 'contact',
        title: 'Need more help?',
        paragraphs: [
          'Our team is available Monday to Saturday, 10am–6pm PKT. We reply to every message within one business day.',
        ],
      },
    ],
  },
  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy policy',
    description: 'What we collect, why we collect it, and the choices you have over your information.',
    breadcrumb: 'Privacy policy',
    updated: 'December 2026',
    sections: [
      {
        id: 'overview',
        title: 'Our approach',
        paragraphs: [
          'Dine Market is a small, independent store. We collect only the information we need to run the shop, fulfil your orders and give you a good experience. We never sell your personal data.',
        ],
      },
      {
        id: 'information',
        title: 'Information we collect',
        paragraphs: ['We collect information in three ways:'],
        list: [
          'Information you give us — your name, email, shipping address and phone number when you create an account, place an order or contact us.',
          'Order information — the products you buy, order value, delivery details and order status.',
          'Technical information — basic device and browser data needed to keep the site secure and working properly.',
        ],
      },
      {
        id: 'use',
        title: 'How we use your information',
        paragraphs: ['Your information is used to:'],
        list: [
          'Process and deliver your orders.',
          'Send order confirmations, dispatch updates and replies to your messages.',
          'Provide customer support and handle returns.',
          'Send newsletter emails — only if you have opted in. You can unsubscribe at any time.',
          'Improve the site, prevent fraud and meet our legal obligations.',
        ],
      },
      {
        id: 'storage',
        title: 'Cookies & local storage',
        paragraphs: [
          'We use minimal browser storage to keep you signed in and remember your shopping bag between visits. This data stays on your device and is not used for advertising.',
          'You can clear this data at any time through your browser settings. Doing so will sign you out and empty your saved bag.',
        ],
      },
      {
        id: 'sharing',
        title: 'Who we share with',
        paragraphs: [
          'We share only what is necessary with trusted service providers: delivery partners to deliver your order, our email provider to send transactional emails, and our image host for product photography.',
          'We do not sell or rent your personal information to anyone. We may disclose information if required by law.',
        ],
      },
      {
        id: 'rights',
        title: 'Your choices & rights',
        paragraphs: [
          'You can ask us to access, correct or delete your personal information, or unsubscribe from marketing emails at any time. To make a request, email hello@dinemarket.com from the address linked to your account.',
          'We keep order records for as long as required for accounting and legal purposes. When data is no longer needed, we delete or anonymise it.',
        ],
      },
      {
        id: 'contact',
        title: 'Contact us',
        paragraphs: [
          'Questions about this policy? Email hello@dinemarket.com or use the contact form. We will respond within one business day.',
        ],
      },
    ],
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms of service',
    description: 'The ground rules for shopping with Dine Market. Plain language, no surprises.',
    breadcrumb: 'Terms of service',
    updated: 'December 2026',
    sections: [
      {
        id: 'use',
        title: 'Using this site',
        paragraphs: [
          'By accessing or shopping on this site you agree to these terms. If you do not agree, please do not use the site.',
          'You must be at least 18 years old, or have permission from a parent or guardian, to place an order.',
        ],
      },
      {
        id: 'accounts',
        title: 'Your account',
        paragraphs: [
          'You are responsible for keeping your login details secure and for all activity that happens under your account. Please tell us immediately if you suspect unauthorised access.',
          'We may suspend or close accounts that are used for fraud, abuse or behaviour that harms other customers or the store.',
        ],
      },
      {
        id: 'orders',
        title: 'Orders & pricing',
        paragraphs: [
          'All prices are shown in US dollars and include applicable taxes. We reserve the right to correct pricing errors and to cancel an order if an item is mispriced.',
          'An order is confirmed once you receive a confirmation email. If an item becomes unavailable after you order, we will contact you to arrange a refund or alternative.',
        ],
      },
      {
        id: 'payment',
        title: 'Payment',
        paragraphs: [
          'We currently offer cash on delivery and card on delivery. Payment is collected when your order is delivered. No online payment is required at checkout.',
        ],
      },
      {
        id: 'shipping',
        title: 'Shipping & returns',
        paragraphs: [
          'Delivery times and return eligibility are described in our shipping and returns policy, which forms part of these terms.',
        ],
      },
      {
        id: 'content',
        title: 'Content & intellectual property',
        paragraphs: [
          'All content on this site — including text, photography, logos and designs — belongs to Dine Market or is used with permission. You may not reproduce or use it commercially without written consent.',
        ],
      },
      {
        id: 'liability',
        title: 'Limitation of liability',
        paragraphs: [
          'We work hard to keep the site accurate and available, but we cannot guarantee uninterrupted access or that every description is error-free. To the extent permitted by law, our liability is limited to the value of your order.',
          'Nothing in these terms limits your statutory consumer rights.',
        ],
      },
      {
        id: 'contact',
        title: 'Questions',
        paragraphs: [
          'If anything here is unclear, email hello@dinemarket.com and we will be happy to explain. These terms are governed by the laws of Pakistan.',
        ],
      },
    ],
  },
};

export default function InfoPage({ page = 'shipping' }) {
  const content = pages[page] || pages.shipping;

  useEffect(() => {
    document.title = `${content.title} — Dine Market`;
  }, [content.title]);

  return (
    <>
      <PageHeader
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: content.breadcrumb }]}
      >
        <span className="text-xs text-ink-muted">Last updated · {content.updated}</span>
      </PageHeader>

      <section className="container-page py-8 sm:py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                On this page
              </p>
              <nav className="mt-3 space-y-1.5" aria-label="Page sections">
                {content.sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block text-sm text-ink-muted transition hover:text-ink"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>

              <div className="mt-8 rounded-2xl border border-ink/10 bg-paper-100 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <LifeBuoy className="h-4 w-4 text-accent-dark" /> Need help?
                </p>
                <p className="mt-2 text-xs leading-5 text-ink-muted">
                  Our team replies within one business day.
                </p>
                <Link to="/contact" className={buttonClasses({ variant: 'outline', size: 'sm', className: 'mt-3 w-full' })}>
                  Contact us
                </Link>
              </div>
            </div>
          </aside>

          <div className="max-w-3xl">
            <div className="rounded-2xl bg-paper-100 px-5 py-4 text-xs leading-6 text-ink-muted">
              <p className="font-semibold text-ink">The short version</p>
              <p className="mt-1">
                {page === 'shipping'
                  ? 'Free shipping over $150, dispatch within one business day, and 30 days to change your mind.'
                  : page === 'privacy'
                    ? 'We collect only what we need, never sell your data, and you can ask us to delete it at any time.'
                    : 'Shop fairly, keep your account secure, pay on delivery, and reach out if anything is unclear.'}
              </p>
            </div>

            <div className="mt-8 space-y-9">
              {content.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="font-display text-xl font-bold sm:text-2xl">{section.title}</h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-ink-muted">
                    {section.paragraphs?.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  {section.list ? (
                    <ul className="mt-3 space-y-2">
                      {section.list.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-ink-muted">
                          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent/30 text-ink">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-ink/10 bg-white p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold">Still have a question?</p>
                  <p className="mt-0.5 text-xs text-ink-muted">Email hello@dinemarket.com — we are happy to help.</p>
                </div>
              </div>
              <Link to="/contact" className={buttonClasses({ size: 'sm', className: 'shrink-0' })}>
                Get in touch <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
