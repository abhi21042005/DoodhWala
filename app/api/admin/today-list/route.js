import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import { startOfDay, isPaused, formatDate, getWeekdayForDate } from '@/lib/dates';

// GET /api/admin/today-list
// fetches all customer drops for today, grouped by area
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized: Admin required' }, { status: 403 });
  }

  const today = startOfDay(new Date());
  const appWeekday = getWeekdayForDate(today);

  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      include: {
        user: true,
        product: true,
        days: true,
        pauses: true,
        deliveries: {
          where: { date: today },
        },
      },
    });

    const areas = {};
    let totalLitres = 0;
    let deliveredCount = 0;
    let scheduledCount = 0;
    let outForDeliveryCount = 0;
    let missedCount = 0;
    let pausedCount = 0;

    for (const sub of subscriptions) {
      const area = sub.user.area || 'Other Areas';

      const explicit = sub.deliveries[0];
      const paused = isPaused(today, sub.pauses);
      const planDay = sub.days.find((d) => d.weekday === appWeekday);

      let litres = explicit ? explicit.litres : (paused ? 0 : planDay?.litres ?? 0);
      let status = explicit ? explicit.status : (paused ? 'PAUSED' : litres > 0 ? 'SCHEDULED' : 'OFF');

      // Keep the dispatch board focused on today's actual stops. A customer's
      // active weekly plan may have no delivery on this weekday.
      if (status === 'OFF') continue;

      if (!areas[area]) areas[area] = [];

      if (status === 'DELIVERED') deliveredCount++;
      if (status === 'SCHEDULED') scheduledCount++;
      if (status === 'OUT_FOR_DELIVERY') outForDeliveryCount++;
      if (status === 'MISSED' || status === 'FAILED') missedCount++;
      if (status === 'PAUSED') pausedCount++;
      totalLitres += litres;

      areas[area].push({
        subscriptionId: sub.id,
        deliveryId: explicit?.id || null,
        userId: sub.user.id,
        userName: sub.user.name,
        userPhone: sub.user.phone,
        userAddress: sub.user.address,
        userBalance: sub.user.walletBalance,
        productName: sub.product.name,
        litres,
        status,
        proofUrl: explicit?.proofUrl || null,
        note: explicit?.note || '',
      });
    }

    return NextResponse.json({
      areas,
      totals: {
        totalLitres: Math.round(totalLitres * 10) / 10,
        deliveredCount,
        scheduledCount,
        outForDeliveryCount,
        missedCount,
        pausedCount,
        formattedDate: formatDate(today),
      },
    });
  } catch (error) {
    console.error('Error fetching today list:', error);
    return NextResponse.json({ error: 'Failed to fetch list' }, { status: 500 });
  }
}

