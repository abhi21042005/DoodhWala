import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import { startOfDay, isPaused, getWeekdayForDate } from '@/lib/dates';
import { calcDayAmount } from '@/lib/money';

// POST /api/admin/process-today
// executes daily delivery fulfillment batch inside a single atomic Prisma transaction
export async function POST() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
  }

  const today = startOfDay(new Date());
  const appWeekday = getWeekdayForDate(today);

  try {
    const summary = await prisma.$transaction(async (tx) => {
      // 1. fetch all active subscriptions with product, user, plan days, and active pauses
      const activeSubscriptions = await tx.subscription.findMany({
        where: { status: 'ACTIVE' },
        include: {
          user: true,
          product: true,
          days: true,
          pauses: true,
        },
      });

      let scheduledCount = 0;
      let missedCount = 0;
      let pausedCount = 0;
      let skippedCount = 0;
      let alreadyPreparedCount = 0;

      for (const sub of activeSubscriptions) {
        // check if delivery record already exists for today
        const existingDelivery = await tx.delivery.findUnique({
          where: {
            subscriptionId_date: {
              subscriptionId: sub.id,
              date: today,
            },
          },
        });

        // Keep completed and assigned route records stable when the admin retries.
        if (existingDelivery && ['DELIVERED', 'FAILED', 'OUT_FOR_DELIVERY'].includes(existingDelivery.status)) {
          alreadyPreparedCount++;
          continue;
        }

        // check if subscriber has an active pause covering today
        const isTodayPaused = isPaused(today, sub.pauses);
        if (isTodayPaused) {
          await tx.delivery.upsert({
            where: {
              subscriptionId_date: {
                subscriptionId: sub.id,
                date: today,
              },
            },
            update: {
              status: 'PAUSED',
              litres: 0,
              amount: 0,
              note: 'Subscriber paused delivery',
            },
            create: {
              subscriptionId: sub.id,
              date: today,
              status: 'PAUSED',
              litres: 0,
              amount: 0,
              note: 'Subscriber paused delivery',
            },
          });
          pausedCount++;
          continue;
        }

        // check if customer explicitly skipped today
        if (existingDelivery && existingDelivery.status === 'SKIPPED') {
          skippedCount++;
          continue;
        }

        // get planned litres for today (or explicit override if set)
        const planDay = sub.days.find((d) => d.weekday === appWeekday);
        const litres = existingDelivery ? existingDelivery.litres : (planDay?.litres ?? 0);

        if (litres <= 0) {
          await tx.delivery.upsert({
            where: {
              subscriptionId_date: {
                subscriptionId: sub.id,
                date: today,
              },
            },
            update: { status: 'OFF', litres: 0, amount: 0 },
            create: {
              subscriptionId: sub.id,
              date: today,
              status: 'OFF',
              litres: 0,
              amount: 0,
            },
          });
          skippedCount++;
          continue;
        }

        const amount = calcDayAmount(litres, sub.product.pricePerLitre);

        // Check available funds before dispatch. The actual debit happens only
        // after a driver or admin records a successful delivery.
        const currentUser = await tx.user.findUnique({ where: { id: sub.user.id }, select: { walletBalance: true } });

        if (!currentUser || currentUser.walletBalance < amount) {
          // Do not dispatch or bill if the customer cannot cover the planned delivery.
          await tx.delivery.upsert({
            where: {
              subscriptionId_date: {
                subscriptionId: sub.id,
                date: today,
              },
            },
            update: {
              status: 'MISSED',
              litres,
              amount,
              note: `Insufficient balance (₹${currentUser?.walletBalance.toFixed(2) ?? 0} < ₹${amount.toFixed(2)})`,
            },
            create: {
              subscriptionId: sub.id,
              date: today,
              status: 'MISSED',
              litres,
              amount,
              note: `Insufficient balance (₹${currentUser?.walletBalance.toFixed(2) ?? 0} < ₹${amount.toFixed(2)})`,
            },
          });
          missedCount++;
        } else {
          await tx.delivery.upsert({
            where: {
              subscriptionId_date: {
                subscriptionId: sub.id,
                date: today,
              },
            },
            update: {
              status: 'SCHEDULED',
              litres,
              amount,
              billedAt: null,
              note: 'Prepared for delivery; wallet is charged after completion',
            },
            create: {
              subscriptionId: sub.id,
              date: today,
              status: 'SCHEDULED',
              litres,
              amount,
              note: 'Prepared for delivery; wallet is charged after completion',
            },
          });
          scheduledCount++;
        }
      }

      return {
        total: activeSubscriptions.length,
        scheduled: scheduledCount,
        missed: missedCount,
        paused: pausedCount,
        skipped: skippedCount,
        alreadyPrepared: alreadyPreparedCount,
      };
    });

    return NextResponse.json({
      success: true,
      message: `Prepared today's route: ${summary.scheduled} scheduled, ${summary.missed} missed (low balance), ${summary.paused} paused. Wallets are charged only after successful delivery.`,
      summary,
    });
  } catch (error) {
    console.error('Process today error:', error);
    return NextResponse.json(
      { error: 'Failed to process deliveries: ' + (error?.message || String(error)) },
      { status: 500 }
    );
  }
}
