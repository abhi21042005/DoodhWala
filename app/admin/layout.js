'use client';

// nested layout for dairy owner admin portal
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';

const ADMIN_LINKS = [
  { href: '/admin', label: "Today's Deliveries", icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { href: '/admin/water', label: 'Water Orders', icon: 'M12 3.5s6 6.1 6 10.5a6 6 0 11-12 0c0-4.4 6-10.5 6-10.5z' },
  { href: '/admin/dairy-products', label: 'Ghee & Paneer', icon: 'M20 7h-9m3-4v8m-7 3H4a1 1 0 00-1 1v5a1 1 0 001 1h12a1 1 0 001-1v-5a1 1 0 00-1-1h-4l-2-2H7l-2 2' },
  { href: '/admin/milk-passport', label: 'Milk Passport', icon: 'M12 3v3m0 0 4 2v9a4 4 0 01-8 0V8l4-2z' },
  { href: '/admin/analytics', label: 'Analytics', icon: 'M4 19V5m0 14h16M8 16v-4m4 4V8m4 8v-6' },
  { href: '/admin/delivery-partners', label: 'Delivery Partners', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zm-8 9a8 8 0 0116 0' },
  { href: '/admin/support', label: 'Support Queue', icon: 'M12 18h.01M9.1 9a3 3 0 015.8 1c0 2-3 2-3 5m9-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { href: '/admin/bottles', label: 'Bottle Returns', icon: 'M9 3h6v3l1 2v11H8V8l1-2V3z' },
  { href: '/admin/service-areas', label: 'Service Areas', icon: 'M12 21s7-5.5 7-12a7 7 0 10-14 0c0 6.5 7 12 7 12zm0-9a3 3 0 110-6 3 3 0 010 6z' },
  { href: '/admin/customers', label: 'Customers & Balances', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
  { href: '/admin/products', label: 'Milk Prices (Uncontrolled)', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <div className="dw-workspace pb-16">
      {/* Admin header */}
      <div className="dw-admin-banner p-5 sm:p-7 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-green-light block">
            Dairy Owner Administration Portal
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif mt-0.5">
            DoodhWala Farm Dispatch • {user?.name || 'Dairy Owner'}
          </h1>
        </div>

        {/* Quick Nav Links */}
        <div className="flex flex-wrap items-center gap-2">
          {ADMIN_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-white text-green-deep font-bold'
                    : 'bg-green-mid/70 text-white hover:bg-green-mid'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div>{children}</div>
    </div>
  );
}
