// Rendering Strategy: SSR (Dynamic Server-Side Rendering)
// Lists all registered dairy subscribers with live balances and subscription plans.

import Link from 'next/link';
import Card from '@/components/ui/Card';
import prisma from '@/lib/prisma';
import { formatRupees } from '@/lib/money';
import { formatDateFull } from '@/lib/dates';

export const metadata = {
  title: 'Customer Directory & Balances',
  description: 'Manage subscribers, view wallet ledgers, and check delivery addresses.',
};

const WEEKDAYS = [
  { full: 'Monday', short: 'Mon' },
  { full: 'Tuesday', short: 'Tue' },
  { full: 'Wednesday', short: 'Wed' },
  { full: 'Thursday', short: 'Thu' },
  { full: 'Friday', short: 'Fri' },
  { full: 'Saturday', short: 'Sat' },
  { full: 'Sunday', short: 'Sun' },
];

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: 'CUSTOMER' },
    include: {
      subscriptions: {
        orderBy: { startDate: 'desc' },
        include: {
          product: true,
          days: { orderBy: { weekday: 'asc' } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-serif text-gray-900">
            Subscriber Directory ({customers.length} Customers)
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">View customer details, subscribed milk variety, each day&apos;s quantity, balance, and delivery history.</p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[1180px] w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase text-gray-500">
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Area & Address</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Milk Variety</th>
                <th className="py-3 px-4">Daily quantities (L)</th>
                <th className="py-3 px-4 text-right">Weekly total</th>
                <th className="py-3 px-4 text-right">Wallet Balance</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {customers.map((c) => {
                const sub = c.subscriptions.find((subscription) => subscription.status === 'ACTIVE') || c.subscriptions[0];
                const schedule = WEEKDAYS.map((_, weekday) => sub?.days.find((day) => day.weekday === weekday)?.litres || 0);
                const weeklyTotal = schedule.reduce((sum, amount) => sum + amount, 0);
                const isLow = c.walletBalance < 150;

                return (
                  <tr key={c.id} className="hover:bg-cream-dark/30">
                    <td className="py-3 px-4">
                      <strong className="block text-gray-900 font-serif">{c.name}</strong>
                      <span className="text-[11px] text-gray-400">
                        Joined {formatDateFull(c.createdAt)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs max-w-xs">
                      <span className="font-semibold text-gray-800 block">{c.area}</span>
                      <span className="text-gray-500 truncate block">{c.address}</span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-mono text-gray-800 block">{c.phone}</span>
                      <span className="text-gray-400 block">{c.email}</span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-medium text-gray-800">
                        {sub?.product?.name || 'No Plan'}
                      </span>
                      <span className="text-gray-400 block text-[11px]">
                        Status: {sub?.status || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[10px]">
                      {sub ? (
                        <div className="grid min-w-56 grid-cols-7 gap-1">
                          {schedule.map((amount, weekday) => (
                            <span key={weekday} title={WEEKDAYS[weekday].full} className="rounded-md bg-cream-dark/70 px-1 py-1 text-center font-mono text-gray-700">
                              <span className="block font-sans text-[8px] uppercase text-gray-500">{WEEKDAYS[weekday].short}</span>
                              {Number(amount).toFixed(1)}
                            </span>
                          ))}
                        </div>
                      ) : <span className="text-gray-400">No plan</span>}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-gray-800">{sub ? `${Number(weeklyTotal).toFixed(1)} L` : '—'}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold whitespace-nowrap">
                      <span className={isLow ? 'text-red-soft' : 'text-green-deep'}>
                        {formatRupees(c.walletBalance)}
                      </span>
                      {isLow && (
                        <span className="block text-[10px] text-red-soft font-sans">
                          Low balance
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="text-xs font-semibold text-green-deep hover:underline px-2.5 py-1 rounded bg-green-light"
                      >
                        Ledger →
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {customers.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-500">No customer accounts are registered yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

