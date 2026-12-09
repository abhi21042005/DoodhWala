'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ADMIN_LINKS = [
  { href: '/admin/deliveries', label: "Today's Dispatch" },
  { href: '/admin/overview', label: 'Subscribers & Overview' },
  { href: '/admin/customers', label: 'Customers & Plans' },
  { href: '/admin/analytics', label: 'Analytics' },
  { href: '/admin/products', label: 'Milk Prices' },
  { href: '/admin/dairy-products', label: 'Ghee & Paneer' },
  { href: '/admin/water', label: 'Water Orders' },
  { href: '/admin/delivery-partners', label: 'Delivery Partners' },
  { href: '/admin/service-areas', label: 'Service Areas' },
  { href: '/admin/support', label: 'Support Queue' },
  { href: '/admin/bottles', label: 'Bottle Returns' },
  { href: '/admin/milk-passport', label: 'Milk Passport' },
];

export default function AdminPortalShell({ children, userName }) {
  const pathname = usePathname();

  return (
    <div className="dw-workspace pb-16">
      <div className="dw-admin-banner mb-6 flex flex-col gap-4 rounded-[1.75rem] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-[.18em] text-green-light">
              Dairy owner administration
            </span>
            <h1 className="mt-1 font-serif text-2xl font-bold sm:text-3xl">DoodhWala Farm Dispatch</h1>
            <p className="mt-1 text-sm text-gray-600">Dairy operations · Signed in as {userName}</p>
          </div>
          <Link href="/" className="relative z-10 text-xs font-semibold text-green-light hover:underline">View customer website ↗</Link>
        </div>

        <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
          {ADMIN_LINKS.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-white text-green-deep'
                    : 'bg-green-mid/70 text-white hover:bg-green-mid'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div>{children}</div>
    </div>
  );
}

