import prisma from '@/lib/prisma';
import { roundTwo } from '@/lib/analytics';

const ROUTE_STATUSES = ['SCHEDULED', 'OUT_FOR_DELIVERY'];

export async function completeDelivery(deliveryId, { status, note = '', proofUrl = null }) {
  if (!['DELIVERED', 'FAILED'].includes(status)) return { success: false, error: 'Choose delivered or failed.' };

  try {
    return await prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.findUnique({
        where: { id: deliveryId },
        include: { subscription: { include: { user: true, product: true } } },
      });
      if (!delivery) return { success: false, error: 'Delivery was not found.' };
      if (!ROUTE_STATUSES.includes(delivery.status) || delivery.billedAt) {
        return { success: false, error: 'Only an uncompleted, prepared delivery can be completed.' };
      }

      const nextNote = status === 'FAILED' ? (note || 'Delivery could not be completed') : (note || 'Delivered and billed once');
      const claimed = await tx.delivery.updateMany({
        where: { id: delivery.id, status: { in: ROUTE_STATUSES }, billedAt: null },
        data: { status, billedAt: status === 'DELIVERED' ? new Date() : null, note: nextNote, proofUrl: proofUrl || undefined },
      });
      if (claimed.count !== 1) return { success: false, error: 'This delivery was already updated by another action.' };

      if (status === 'FAILED') {
        await tx.deliveryAssignment.updateMany({ where: { deliveryId }, data: { status: 'FAILED', failureReason: note, completedAt: new Date() } });
        await tx.notification.create({ data: { userId: delivery.subscription.userId, title: 'Delivery could not be completed', message: 'The delivery was marked failed. Contact the dairy if you need to reschedule.' } });
        return { success: true, billed: false };
      }

      const amount = roundTwo(delivery.amount);
      const debit = await tx.user.updateMany({
        where: { id: delivery.subscription.userId, walletBalance: { gte: amount } },
        data: { walletBalance: { decrement: amount } },
      });

      if (debit.count !== 1) {
        await tx.delivery.update({ where: { id: delivery.id }, data: { status: 'MISSED', billedAt: null, proofUrl: null, note: 'Not delivered: wallet balance was insufficient.' } });
        await tx.deliveryAssignment.updateMany({ where: { deliveryId }, data: { status: 'FAILED', failureReason: 'Insufficient wallet balance', completedAt: new Date() } });
        return { success: false, error: 'The wallet balance is too low. The delivery was marked missed and was not billed.' };
      }

      const user = await tx.user.findUnique({ where: { id: delivery.subscription.userId }, select: { walletBalance: true } });
      await tx.walletTransaction.create({
        data: {
          userId: delivery.subscription.userId,
          type: 'DEBIT',
          amount,
          balanceAfter: roundTwo(user.walletBalance),
          description: `Milk delivery ${delivery.id}: ${delivery.litres} L ${delivery.subscription.product.name}`,
        },
      });
      await tx.deliveryAssignment.updateMany({ where: { deliveryId }, data: { status: 'DELIVERED', failureReason: '', completedAt: new Date() } });
      await tx.notification.create({ data: { userId: delivery.subscription.userId, title: 'Milk delivery completed', message: `${delivery.litres} L ${delivery.subscription.product.name} was recorded as delivered. ${amount.toFixed(2)} was deducted from your wallet.` } });
      return { success: true, billed: true, balanceAfter: user.walletBalance };
    });
  } catch (error) {
    console.error('Delivery completion transaction failed:', error);
    return { success: false, error: 'The delivery could not be completed. Try again.' };
  }
}
