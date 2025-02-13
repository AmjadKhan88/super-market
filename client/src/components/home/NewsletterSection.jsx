import NewsletterForm from '@/components/forms/NewsletterForm';

export default function NewsletterSection() {
  return (
    <section className="section pb-20 pt-10 sm:pt-14">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ink px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-accent">
              The Dine list
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Good things, in your inbox.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/55">
              New arrivals, styling notes and member-only offers. Join 12,000+ subscribers — we
              keep it good, never noisy.
            </p>
            <NewsletterForm tone="dark" className="mx-auto mt-7" />
            <p className="mt-3 text-[11px] text-white/35">
              By subscribing you agree to our privacy policy. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
