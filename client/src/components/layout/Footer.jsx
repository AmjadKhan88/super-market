import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import Logo from './Logo';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'Women', to: '/shop/women' },
      { label: 'Men', to: '/shop/men' },
      { label: 'Kids', to: '/shop/kids' },
      { label: 'All products', to: '/shop' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Contact us', to: '/contact' },
      { label: 'Shipping & returns', to: '/shipping-returns' },
      { label: 'Privacy policy', to: '/privacy-policy' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'My profile', to: '/account/profile' },
      { label: 'My orders', to: '/account/orders' },
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
    ],
  },
];

const socials = [
  { label: 'Instagram', href: 'https://instagram.com', Icon: Instagram },
  { label: 'Facebook', href: 'https://facebook.com', Icon: Facebook },
  { label: 'Twitter', href: 'https://twitter.com', Icon: Twitter },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-5 text-sm leading-6 text-white/55">
              A small, artisan label offering a thoughtfully curated collection of high-quality
              everyday essentials — designed to be worn on repeat.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-accent hover:text-accent"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-white/70 transition hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:grid-cols-3">
          <a href="mailto:hello@dinemarket.com" className="flex items-center gap-2 transition hover:text-accent">
            <Mail className="h-4 w-4 text-accent" /> hello@dinemarket.com
          </a>
          <a href="tel:+923001234567" className="flex items-center gap-2 transition hover:text-accent">
            <Phone className="h-4 w-4 text-accent" /> +92 300 123 4567
          </a>
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-accent" /> Lahore, Pakistan
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Dine Market. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-white/15 px-2 py-1 text-[10px] font-semibold tracking-wider">
              VISA
            </span>
            <span className="rounded border border-white/15 px-2 py-1 text-[10px] font-semibold tracking-wider">
              MASTERCARD
            </span>
            <span className="rounded border border-white/15 px-2 py-1 text-[10px] font-semibold tracking-wider">
              CASH ON DELIVERY
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
