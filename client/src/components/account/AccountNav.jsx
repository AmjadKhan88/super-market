import { NavLink } from 'react-router-dom';
import { Package, UserRound } from 'lucide-react';
import { cn } from '@/utils/cn';

const links = [
  { label: 'My orders', to: '/account/orders', Icon: Package },
  { label: 'My profile', to: '/account/profile', Icon: UserRound },
];

export default function AccountNav() {
  return (
    <nav className="flex gap-2 overflow-x-auto no-scrollbar" aria-label="Account navigation">
      {links.map(({ label, to, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition',
              isActive
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-white text-ink-muted hover:border-ink hover:text-ink'
            )
          }
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
