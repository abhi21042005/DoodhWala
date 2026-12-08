import Link from 'next/link';
import Card from '@/components/ui/Card';
import prisma from '@/lib/prisma';
import { formatRupees } from '@/lib/money';
import { getWeekdayForDate, isPaused, startOfDay } from '@/lib/dates';

export const metadata = {
  title: 'Admin Overview | DoodhWala',
  description: 'Review DoodhWala customers, milk subscriptions, delivery quantities, and open product orders.',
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

const QUICK_LINKS = [
  { href: '/admin/customers', label: 'Customer directory', detail: 'Profiles, balances and subscription records' },
  { href: '/admin/deliveries', label: "Today's deliveries", detail: 'Prepare routes and record delivery status' },
  { href: '/admin/products', label: 'Milk catalog & prices', detail: 'Manage milk varieties and rates' },
  { href: '/admin/dairy-products', label: 'Ghee & paneer orders', detail: 'Manage packs, stock and customer orders' },
  { href: '/admin/water', label: 'Water delivery', detail: 'Manage sizes, prices and bookings' },
  { href: '/admin/analytics', label: 'Dairy analytics', detail: 'Review demand, balances and delivery trends' },
];

function litres(value) {
  return `${Number(value || 0).toFixed(1)} L`;
}

function MetricCard({ label, value, detail, tone = 'green' }) {
  const marker = tone === 'gold' ? 'border-l-amber-500' : tone === 'sage' ? 'border-l-green-mid' : 'border-l-green-deep';
  return (
    <Card className={`border-l-4 ${marker} p-5`}>
      <span className="text-[10px] font-semibold uppercase tracking-[.14em] text-gray-500">{label}</span>
      <strong className="mt-2 block font-serif text-3xl font-bold text-gray-900">{value}</strong>
      <span className="mt-1 block text-xs text-gray-500">{detail}</span>
    </Card>
  );
}

export default async function AdminOverviewPage() {
  const today = startOfDay(new Date());
  const todayWeekday = getWeekdayForDate(today);
  const [customerCount, lowBalanceCount, pausedSubscriptionCount, dairyOpenCount, waterOpenCount, subscriptions] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.user.count({ where: { role: 'CUSTOMER', walletBalance: { lt: 150 } } }),
    prisma.subscription.count({ where: { status: 'PAUSED', user: { role: 'CUSTOMER' } } }),
    prisma.dairyProductOrder.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY'] } } }),
    prisma.waterOrder.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'OUT_FOR_DELIVERY'] } } }),
    prisma.subscription.findMany({
      where: { status: 'ACTIVE', user: { role: 'CUSTOMER' } },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, area: true, address: true, walletBalance: true } },
        product: { select: { name: true, pricePerLitre: true } },
        days: { orderBy: { weekday: 'asc' }, select: { weekday: true, litres: true } },
        pauses: {
          where: { fromDate: { lte: today }, toDate: { gte: today } },
          select: { fromDate: true, toDate: true },
        },
      },
      orderBy: { startDate: 'desc' },
    }),
  ]);

  const plannedToday = subscriptions.reduce((sum, subscription) => {
    if (isPaused(today, subscription.pauses)) return sum;
    return sum + (subscription.days.find((day) => day.weekday === todayWeekday)?.litres || 0);
  }, 0);
  const plannedWeek = subscriptions.reduce(
    (sum, subscription) => sum + subscription.days.reduce((weekly, day) => weekly + day.litres, 0),
    0,
  );
  const openOrders = dairyOpenCount + waterOpenCount;
  const latestSubscriptions = subscriptions.slice(0, 30);

  return (
    <div className="space-y-6">
      <header className="dw-section-heading">
        <div><span className="dw-eyebrow">Dairy operations</span><h2>Admin Overview</h2></div>
        <p>See who is subscribed, the milk variety they chose, each day’s quantity, and the work that needs attention.</p>
      </header>

      <section aria-label="Dairy summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Customers" value={customerCount} detail="Registered customer accounts" />
        <MetricCard label="Active milk subscriptions" value={subscriptions.length} detail={`${pausedSubscriptionCount} paused subscription${pausedSubscriptionCount === 1 ? '' : 's'}`} tone="sage" />
        <MetricCard label="Planned milk today" value={litres(plannedToday)} detail={`${today.toLocaleDateString('en-IN', { weekday: 'long' })} schedule, including pauses`} tone="gold" />
        <MetricCard label="Planned this week" value={litres(plannedWeek)} detail="Across active weekly plans" />
        <MetricCard label="Open product orders" value={openOrders} detail={`${dairyOpenCount} ghee/paneer · ${waterOpenCount} water`} tone="sage" />
      </section>

      <Card className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-lg font-bold text-gray-900">Active subscribers & weekly quantities</h3>
            <p className="mt-1 text-xs text-gray-500">Milk quantities are shown for every weekday, in litres per customer.</p>
          </div>
          <Link href="/admin/customers" className="text-xs font-semibold text-green-deep hover:underline">View all customers →</Link>
        </div>

        {latestSubscriptions.length === 0 ? (
          <p className="p-6 text-sm text-gray-600">No active milk subscriptions yet. Customer plans will appear here after they are saved.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[1180px] w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-4 py-3">Customer & delivery area</th>
                  <th className="px-4 py-3">Milk subscription</th>
                  {WEEKDAYS.map((day) => <th key={day.full} className="px-2 py-3 text-center" title={day.full}>{day.short}</th>)}
                  <th className="px-3 py-3 text-right">Week</th>
                  <th className="px-4 py-3 text-right">Wallet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {latestSubscriptions.map((subscription) => {
                  const schedule = WEEKDAYS.map((_, weekday) => subscription.days.find((day) => day.weekday === weekday)?.litres || 0);
                  const weeklyTotal = schedule.reduce((sum, amount) => sum + amount, 0);
                  const isLow = subscription.user.walletBalance < 150;
                  return (
                    <tr key={subscription.id} className="align-top hover:bg-cream-dark/30">
                      <td className="max-w-64 px-4 py-3">
                        <Link href={`/admin/customers/${subscription.user.id}`} className="font-semibold text-gray-900 hover:text-green-deep hover:underline">{subscription.user.name}</Link>
                        <span className="mt-0.5 block font-mono text-[10px] text-gray-500">{subscription.user.phone}</span>
                        <span className="mt-1 block truncate text-[10px] text-gray-500" title={subscription.user.address}>{subscription.user.area || 'Area not set'} · {subscription.user.address || 'Address not set'}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <strong className="block text-gray-800">{subscription.product.name}</strong>
                        <span className="mt-0.5 block text-[10px] text-gray-500">{formatRupees(subscription.product.pricePerLitre)} / L · Active</span>
                      </td>
                      {schedule.map((amount, weekday) => (
                        <td key={weekday} className="px-2 py-3 text-center font-mono text-gray-700" title={`${WEEKDAYS[weekday].full}: ${litres(amount)}`}>
                          {Number(amount).toFixed(1)}
                        </td>
                      ))}
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono font-semibold text-green-deep">{litres(weeklyTotal)}</td>
                      <td className={`whitespace-nowrap px-4 py-3 text-right font-mono font-semibold ${isLow ? 'text-red-soft' : 'text-gray-800'}`}>
                        {formatRupees(subscription.user.walletBalance)}
                        {isLow && <span className="mt-0.5 block font-sans text-[9px] font-normal">Low balance</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {subscriptions.length > latestSubscriptions.length && <p className="border-t border-gray-100 px-5 py-3 text-[11px] text-gray-500">Showing the 30 most recently updated active subscriptions.</p>}
      </Card>

      <section aria-labelledby="admin-shortcuts" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div><span className="dw-eyebrow">Quick access</span><h3 id="admin-shortcuts" className="mt-1 font-serif text-xl font-bold text-gray-900">Manage the dairy</h3></div>
          <span className="text-xs text-gray-500">{lowBalanceCount} customer{lowBalanceCount === 1 ? '' : 's'} below ₹150 balance</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="group rounded-2xl border border-gray-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-green-mid hover:shadow-md">
              <span className="flex items-center justify-between gap-3 font-semibold text-gray-900">
                {link.label}<span aria-hidden="true" className="text-green-deep transition-transform group-hover:translate-x-1">↗</span>
              </span>
              <span className="mt-1 block text-xs leading-5 text-gray-500">{link.detail}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

