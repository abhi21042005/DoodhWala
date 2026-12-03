'use server';

import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { waterOptionSchema, waterOrderSchema } from '@/lib/schemas';
import { canEditDay, parseISO, startOfDay } from '@/lib/dates';
import { revalidatePath } from 'next/cache';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
const STATUS_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

function parseWaterOption(formData) {
  return waterOptionSchema.safeParse({
    sizeLabel: formData.get('sizeLabel'),
    price: Number(formData.get('price')),
  });
}

export async function createWaterOrderAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') {
    return { success: false, error: 'Please log in as a customer to book water.' };
  }

  const parsed = waterOrderSchema.safeParse({
    waterOptionId: formData.get('waterOptionId'),
    quantity: Number(formData.get('quantity')),
    deliveryDate: formData.get('deliveryDate'),
    address: formData.get('address'),
    note: formData.get('note') || '',
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check your booking details.' };
  }

  const { waterOptionId, quantity, deliveryDate: dateValue, address, note } = parsed.data;
  const deliveryDate = startOfDay(parseISO(dateValue));
  if (!canEditDay(deliveryDate)) {
    return { success: false, error: 'That delivery date has passed its 10:00 PM IST booking cutoff.' };
  }

  try {
    const option = await prisma.waterOption.findFirst({
      where: { id: waterOptionId, active: true },
    });
    if (!option) {
      return { success: false, error: 'That water size is no longer available. Refresh and choose another.' };
    }

    const total = Math.round(option.price * quantity * 100) / 100;
    const order = await prisma.waterOrder.create({
      data: {
        userId: session.userId,
        waterOptionId: option.id,
        optionLabel: option.sizeLabel,
        deliveryDate,
        quantity,
        unitPrice: option.price,
        total,
        address,
        note: note || '',
      },
      select: { id: true },
    });

    revalidatePath('/dashboard/water');
    revalidatePath('/admin/water');
    return { success: true, orderId: order.id };
  } catch (error) {
    console.error('Water booking error:', error);
    return { success: false, error: 'Could not place your water booking. Please try again.' };
  }
}

export async function cancelWaterOrderAction(orderId) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') {
    return { success: false, error: 'Please log in to manage your booking.' };
  }

  try {
    const order = await prisma.waterOrder.findFirst({
      where: { id: orderId, userId: session.userId },
      select: { id: true, status: true, deliveryDate: true },
    });
    if (!order || order.status !== 'PENDING') {
      return { success: false, error: 'Only pending bookings can be cancelled.' };
    }
    if (!canEditDay(order.deliveryDate)) {
      return { success: false, error: 'The booking cutoff has passed; contact the dairy to change this order.' };
    }

    await prisma.waterOrder.update({
      where: { id: order.id },
      data: { status: 'CANCELLED' },
    });
    revalidatePath('/dashboard/water');
    revalidatePath('/admin/water');
    return { success: true };
  } catch (error) {
    console.error('Water booking cancellation error:', error);
    return { success: false, error: 'Could not cancel the booking. Please try again.' };
  }
}

export async function createWaterOptionAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized: Admin role required.' };
  }

  const parsed = parseWaterOption(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check the size and price.' };
  }

  try {
    await prisma.waterOption.create({ data: parsed.data });
    revalidateWaterPages();
    return { success: true };
  } catch (error) {
    console.error('Water option creation error:', error);
    return { success: false, error: 'That size may already exist. Check the catalog and try again.' };
  }
}

export async function updateWaterOptionAction(optionId, formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized: Admin role required.' };
  }

  const parsed = parseWaterOption(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check the size and price.' };
  }

  try {
    await prisma.waterOption.update({
      where: { id: optionId },
      data: {
        ...parsed.data,
        active: formData.get('active') === 'on',
      },
    });
    revalidateWaterPages();
    return { success: true };
  } catch (error) {
    console.error('Water option update error:', error);
    return { success: false, error: 'Could not update this option. Size names must be unique.' };
  }
}

export async function updateWaterOrderStatusAction(orderId, nextStatus) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized: Admin role required.' };
  }
  if (!ORDER_STATUSES.includes(nextStatus)) {
    return { success: false, error: 'Choose a valid order status.' };
  }

  try {
    const order = await prisma.waterOrder.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });
    if (!order || !STATUS_TRANSITIONS[order.status]?.includes(nextStatus)) {
      return { success: false, error: 'This order cannot move to that status.' };
    }

    await prisma.waterOrder.update({
      where: { id: order.id },
      data: { status: nextStatus },
    });
    revalidatePath('/admin/water');
    revalidatePath('/dashboard/water');
    return { success: true };
  } catch (error) {
    console.error('Water order status error:', error);
    return { success: false, error: 'Could not update the order status.' };
  }
}

function revalidateWaterPages() {
  revalidatePath('/admin/water');
  revalidatePath('/dashboard/water');
}
