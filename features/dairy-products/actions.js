'use server';

import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { dairyProductOptionSchema, dairyProductOrderSchema } from '@/lib/schemas';
import { canEditDay, parseISO, startOfDay } from '@/lib/dates';
import { revalidatePath } from 'next/cache';

const ORDER_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

function parseOption(formData) {
  return dairyProductOptionSchema.safeParse({
    category: formData.get('category'),
    packLabel: formData.get('packLabel'),
    price: Number(formData.get('price')),
  });
}

function revalidateDairyPages() {
  revalidatePath('/dashboard/dairy-products');
  revalidatePath('/admin/dairy-products');
}

export async function createDairyProductOrderAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') {
    return { success: false, error: 'Please log in as a customer to order ghee or paneer.' };
  }

  const parsed = dairyProductOrderSchema.safeParse({
    optionId: formData.get('optionId'),
    quantity: Number(formData.get('quantity')),
    deliveryDate: formData.get('deliveryDate'),
    address: formData.get('address'),
    note: formData.get('note') || '',
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check your order details.' };
  }

  const { optionId, quantity, deliveryDate: dateValue, address, note } = parsed.data;
  const deliveryDate = startOfDay(parseISO(dateValue));
  if (!canEditDay(deliveryDate)) {
    return { success: false, error: 'That delivery date has passed its 10:00 PM IST booking cutoff.' };
  }

  try {
    const option = await prisma.dairyProductOption.findFirst({ where: { id: optionId, active: true } });
    if (!option) {
      return { success: false, error: 'That pack is no longer available. Refresh and choose another.' };
    }

    const total = Math.round(option.price * quantity * 100) / 100;
    const order = await prisma.dairyProductOrder.create({
      data: {
        userId: session.userId,
        optionId: option.id,
        productName: option.category === 'GHEE' ? 'Ghee' : 'Paneer',
        packLabel: option.packLabel,
        deliveryDate,
        quantity,
        unitPrice: option.price,
        total,
        address,
        note: note || '',
      },
      select: { id: true },
    });

    revalidateDairyPages();
    return { success: true, orderId: order.id };
  } catch (error) {
    console.error('Dairy product order error:', error);
    return { success: false, error: 'Could not place your order. Please try again.' };
  }
}

export async function cancelDairyProductOrderAction(orderId) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') {
    return { success: false, error: 'Please log in to manage your order.' };
  }

  try {
    const order = await prisma.dairyProductOrder.findFirst({
      where: { id: orderId, userId: session.userId },
      select: { id: true, status: true, deliveryDate: true },
    });
    if (!order || order.status !== 'PENDING') {
      return { success: false, error: 'Only pending orders can be cancelled.' };
    }
    if (!canEditDay(order.deliveryDate)) {
      return { success: false, error: 'The booking cutoff has passed; contact the dairy to change this order.' };
    }

    await prisma.dairyProductOrder.update({ where: { id: order.id }, data: { status: 'CANCELLED' } });
    revalidateDairyPages();
    return { success: true };
  } catch (error) {
    console.error('Dairy product order cancellation error:', error);
    return { success: false, error: 'Could not cancel the order. Please try again.' };
  }
}

export async function createDairyProductOptionAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized: Admin role required.' };
  }

  const parsed = parseOption(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check the product and price.' };
  }

  try {
    await prisma.dairyProductOption.create({ data: parsed.data });
    revalidateDairyPages();
    return { success: true };
  } catch (error) {
    console.error('Dairy product option creation error:', error);
    return { success: false, error: 'That product pack already exists. Check the catalog and try again.' };
  }
}

export async function updateDairyProductOptionAction(optionId, formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized: Admin role required.' };
  }

  const parsed = parseOption(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check the product and price.' };
  }

  try {
    await prisma.dairyProductOption.update({
      where: { id: optionId },
      data: { ...parsed.data, active: formData.get('active') === 'on' },
    });
    revalidateDairyPages();
    return { success: true };
  } catch (error) {
    console.error('Dairy product option update error:', error);
    return { success: false, error: 'Could not update this option. Product and pack names must be unique.' };
  }
}

export async function updateDairyProductOrderStatusAction(orderId, nextStatus) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { success: false, error: 'Unauthorized: Admin role required.' };
  }
  if (!Object.hasOwn(ORDER_TRANSITIONS, nextStatus)) {
    return { success: false, error: 'Choose a valid order status.' };
  }

  try {
    const order = await prisma.dairyProductOrder.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });
    if (!order || !ORDER_TRANSITIONS[order.status]?.includes(nextStatus)) {
      return { success: false, error: 'This order cannot move to that status.' };
    }

    await prisma.dairyProductOrder.update({ where: { id: order.id }, data: { status: nextStatus } });
    revalidateDairyPages();
    return { success: true };
  } catch (error) {
    console.error('Dairy product order status error:', error);
    return { success: false, error: 'Could not update the order status.' };
  }
}
