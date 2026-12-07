'use client';

// nested dashboard layout for customer accounts
// includes sidebar navigation, mobile tab bar, and user balance badge
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';
import { formatRupees } from '@/lib/money';

const DASHBOARD_LINKS = [
  { href: '/dashboard', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { href: '/dashboard/planner', label: 'Planner', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { href: '/dashboard/milk-calculator', label: 'Milk Calculator', icon: 'M12 3v18m-5-5 5 5 5-5M5 6h14' },
  { href: '/dashboard/calendar', label: 'Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { href: '/dashboard/water', label: 'Water Delivery', icon: 'M12 3.5s6 6.1 6 10.5a6 6 0 11-12 0c0-4.4 6-10.5 6-10.5z' },
  { href: '/dashboard/dairy-products', label: 'Ghee & Paneer', icon: 'M20 7h-9m3-4v8m-7 3H4a1 1 0 00-1 1v5a1 1 0 001 1h12a1 1 0 001-1v-5a1 1 0 00-1-1h-4l-2-2H7l-2 2' },
  { href: '/dashboard/pause', label: 'Pause Delivery', icon: 'M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { href: '/dashboard/wallet', label: 'Wallet', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  { href: '/dashboard/profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { href: '/dashboard/bottles', label: 'Bottle Returns', icon: 'M9 3h6v3l1 2v11H8V8l1-2V3z' },
  { href: '/dashboard/support', label: 'Support', icon: 'M12 18h.01M9.1 9a3 3 0 015.8 1c0 2-3 2-3 5m9-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { href: '/dashboard/notifications', label: 'Notifications', icon: 'M18 9a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 004 0' },
  { href: '/dashboard/invoices', label: 'Invoices', icon: 'M7 3h7l4 4v14H7zM14 3v5h5M10 13h5m-5 4h5' },
];

export default function DashboardWorkspace({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <div className="dw-workspace pb-20 md:pb-8">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar for tablet & desktop */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="dw-workspace-panel p-4 sticky top-20 space-y-4">
            {/* User Mini Profile */}
            <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="font-serif font-bold text-gray-900 text-sm">
                  {user?.name || 'Customer'}
                </p>
                <p className="text-xs text-gray-500">{user?.area || 'Punjab'}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-500 uppercase font-mono block">Balance</span>
                <span className="text-xs font-mono font-bold text-green-deep">
                  {formatRupees(user?.walletBalance ?? 0)}
                </span>
              </div>
            </div>

            {/* Nav list */}
            <nav className="dw-workspace-nav space-y-1">
              {DASHBOARD_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-green-light text-green-deep font-semibold'
                        : 'text-gray-600 hover:bg-cream hover:text-gray-900'
                    }`}
                  >
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={link.icon} />
                    </svg>
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="dw-mobile-tabs md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-gray-200 px-2 py-1.5 flex justify-around">
        {DASHBOARD_LINKS.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center py-1 px-2 rounded text-[10px] transition-colors ${
                isActive ? 'text-green-deep font-bold' : 'text-gray-500'
              }`}
            >
              <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={link.icon} />
              </svg>
              <span>{link.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

