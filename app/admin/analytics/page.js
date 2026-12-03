import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { addDays, format, startOfDay, startOfMonth } from '@/lib/dates';
import { buildSevenDayForecast, roundTwo, totalAmount } from '@/lib/analytics';
import AnalyticsOverview from '@/features/analytics/AnalyticsOverview';

export const metadata = { title: 'Dairy Analytics & Demand Forecast' };

export default async function AdminAnalyticsPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') redirect('/login');

  const now = new Date();
  const today = startOfDay(now);
  const forecastEnd = addDays(today, 6);
  const revenueStart = startOfMonth(addDays(today, -180));
  const [totalCustomers, subscriptions, recentDeliveries, walletCredits, lowBalanceCustomers, lowBalanceCount] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.subscription.findMany({
      where: { status: { in: ['ACTIVE', 'PAUSED'] } },
      include: { user: { select: { id: true, area: true } }, product: { select: { name: true, pricePerLitre: true } }, days: true, pauses: true },
    }),
    prisma.delivery.findMany({
      where: { date: { gte: revenueStart, lte: forecastEnd } },
      select: { subscriptionId: true, date: true, status: true, litres: true, amount: true, subscription: { select: { product: { select: { name: true } }, user: { select: { area: true } } } } },
      orderBy: { date: 'asc' },
    }),
    prisma.walletTransaction.findMany({ where: { type: 'CREDIT', createdAt: { gte: revenueStart } }, select: { amount: true } }),
    prisma.user.findMany({ where: { role: 'CUSTOMER', walletBalance: { lt: 300 } }, select: { id: true, name: true, area: true, walletBalance: true }, orderBy: { walletBalance: 'asc' }, take: 20 }),
    prisma.user.count({ where: { role: 'CUSTOMER', walletBalance: { lt: 300 } } }),
  ]);

  const activeSubscriptions = subscriptions.filter((item) => item.status === 'ACTIVE');
  const forecast = buildSevenDayForecast(activeSubscriptions, recentDeliveries.filter((item) => item.date <= forecastEnd), today);
  const todayKey = format(today, 'yyyy-MM-dd');
  const todaysDeliveries = recentDeliveries.filter((item) => format(item.date, 'yyyy-MM-dd') === todayKey);
  const completed = recentDeliveries.filter((item) => ['DELIVERED', 'MISSED', 'FAILED'].includes(item.status));
  const delivered = recentDeliveries.filter((item) => item.status === 'DELIVERED');
  const deliveryRevenue = totalAmount(delivered);
  const rechargeTotal = totalAmount(walletCredits);

  const monthlyRevenueMap = new Map();
  for (let offset = 5; offset >= 0; offset--) {
    const keyDate = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const label = format(keyDate, 'MMM');
    monthlyRevenueMap.set(label, { label, amount: 0 });
  }
  for (const delivery of delivered) {
    const label = format(delivery.date, 'MMM');
    if (monthlyRevenueMap.has(label)) monthlyRevenueMap.get(label).amount = roundTwo(monthlyRevenueMap.get(label).amount + delivery.amount);
  }

  const recentDemand = Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(today, offset - 6);
    const label = format(date, 'dd MMM');
    const key = format(date, 'yyyy-MM-dd');
    return { label, litres: roundTwo(delivered.filter((item) => format(item.date, 'yyyy-MM-dd') === key).reduce((sum, item) => sum + item.litres, 0)) };
  });

  const varietyMap = new Map();
  for (const sub of activeSubscriptions) {
    const litres = sub.days.reduce((sum, day) => sum + day.litres, 0) / 7;
    varietyMap.set(sub.product.name, roundTwo((varietyMap.get(sub.product.name) || 0) + litres));
  }
  const popularity = [...varietyMap].map(([label, value]) => ({ label, value }));
  const areaDemand = Object.entries(forecast[0]?.areas || {}).map(([label, value]) => ({ label, value }));
  const pausedToday = subscriptions.filter((item) => item.status === 'PAUSED' || (item.status === 'ACTIVE' && item.pauses.some((pause) => today >= pause.fromDate && today <= pause.toDate))).length;
  const metrics = {
    totalCustomers,
    activeSubscriptions: activeSubscriptions.length,
    pausedToday,
    todayDemand: forecast[0]?.totalLitres || 0,
    deliveredToday: roundTwo(todaysDeliveries.filter((item) => item.status === 'DELIVERED').reduce((sum, item) => sum + item.litres, 0)),
    deliveredCountToday: todaysDeliveries.filter((item) => item.status === 'DELIVERED').length,
    pendingCount: todaysDeliveries.filter((item) => ['SCHEDULED', 'OUT_FOR_DELIVERY'].includes(item.status)).length,
    missedCount: todaysDeliveries.filter((item) => ['MISSED', 'FAILED'].includes(item.status)).length,
    deliveryRevenue: deliveryRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
    walletRechargeTotal: rechargeTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
    deliverySuccessRate: completed.length ? Math.round((delivered.length / completed.length) * 100) : 0,
    lowBalanceCount,
  };

  return <section className="space-y-6"><header className="dw-section-heading"><div><span className="dw-eyebrow">Real database records</span><h1>Dairy Analytics</h1></div><p>Review delivery totals, separate wallet recharges from delivery revenue, and plan seven days of demand by variety and area.</p></header><AnalyticsOverview metrics={metrics} revenue={[...monthlyRevenueMap.values()]} recentDemand={recentDemand} forecast={forecast} popularity={popularity.map((row) => ({ label: row.label, value: row.value }))} areaDemand={areaDemand} lowBalanceCustomers={lowBalanceCustomers} /></section>;
}
