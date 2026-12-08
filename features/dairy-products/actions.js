'use server';

import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { dairyProductOptionSchema, dairyProductOrderSchema } from '@/lib/schemas';
import { canEditDay, parseISO, startOfDay } from '@/lib/dates';
import { PAYMENT_METHOD_NAMES } from '@/features/wallet/paymentMethods';
import { revalidatePath } from 'next/cache';

const ORDER_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

function parseOption(formData) {
  const rawStockQuantity = formData.get('stockQuantity');
  return dairyProductOptionSchema.safeParse({
    category: formData.get('category'),
    displayName: formData.get('displayName'),
    description: formData.get('description') || '',
    imageUrl: formData.get('imageUrl') || '',
    packLabel: formData.get('packLabel'),
    price: Number(formData.get('price')),
    stockQuantity: rawStockQuantity === null || rawStockQuantity === '' ? null : Number(rawStockQuantity),
    deliveryAvailable: formData.get('deliveryAvailable') === 'on',
    archived: formData.get('archived') === 'on',
  });
}

function revalidateDairyPages() {
  revalidatePath('/dashboard/dairy-products');
  revalidatePath('/admin/dairy-products');
  revalidatePath('/products');
}

async function checkOrderPin(pinCode) {
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pinCode}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return { valid: false, serviceable: false };

    const [result] = await response.json();
    const valid = result?.Status?.toLowerCase() === 'success' && Array.isArray(result.PostOffice) && result.PostOffice.length > 0;
    if (!valid) return { valid: false, serviceable: false };

    const area = await prisma.serviceArea.findUnique({
      where: { pinCode },
      select: { active: true },
    });
    return { valid: true, serviceable: area?.active !== false };
  } catch (error) {
    console.error('Dairy order PIN validation failed:', error?.name || 'Unknown error');
    return { valid: false, serviceable: false, unavailable: true };
  }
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
    pinCode: formData.get('pinCode'),
    address: formData.get('address'),
    note: formData.get('note') || '',
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check your order details.' };
  }

  const { optionId, quantity, deliveryDate: dateValue, pinCode, address, note } = parsed.data;
  const deliveryDate = startOfDay(parseISO(dateValue));
  if (!canEditDay(deliveryDate)) {
    return { success: false, error: 'That delivery date has passed its 10:00 PM IST booking cutoff.' };
  }

  const pinCheck = await checkOrderPin(pinCode);
  if (!pinCheck.valid) {
    return {
      success: false,
      error: pinCheck.unavailable
        ? 'PIN validation is temporarily unavailable. Please try again.'
        : 'We could not verify that PIN code. Find the location again and retry.',
    };
  }
  if (!pinCheck.serviceable) {
    return { success: false, error: 'Delivery is temporarily paused for this PIN by the dairy.' };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: session.userId }, select: { role: true } });
      if (!user || user.role !== 'CUSTOMER') return { error: 'Please log in as a customer to place an order.' };

      const option = await tx.dairyProductOption.findFirst({
        where: { id: optionId, active: true, deliveryAvailable: true },
      });
      if (!option) return { error: 'That pack is no longer available. Refresh and choose another.' };
      if (option.stockQuantity !== null && option.stockQuantity < quantity) {
        return { error: 'There are not enough packs in stock for this order.' };
      }

      const order = await tx.dairyProductOrder.create({
        data: {
          userId: session.userId,
          optionId: option.id,
          productName: option.displayName || (option.category === 'GHEE' ? 'Ghee' : 'Paneer'),
          packLabel: option.packLabel,
          deliveryDate,
          quantity,
          unitPrice: option.price,
          total: Math.round(option.price * quantity * 100) / 100,
          address,
          pinCode,
          note: note || '',
        },
        select: { id: true },
      });

      return { orderId: order.id };
    });

    if (result.error) return { success: false, error: result.error };

    revalidateDairyPages();
    return { success: true, orderId: result.orderId };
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
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.dairyProductOrder.findFirst({
        where: { id: orderId, userId: session.userId },
        select: { id: true, optionId: true, quantity: true, status: true, paymentStatus: true, deliveryDate: true },
      });
      if (!order || order.status !== 'PENDING') return { error: 'Only pending orders can be cancelled.' };
      if (!canEditDay(order.deliveryDate)) {
        return { error: 'The booking cutoff has passed; contact the dairy to change this order.' };
      }

      if (order.paymentStatus === 'SIMULATED') {
        await tx.dairyProductOption.updateMany({
          where: { id: order.optionId, stockQuantity: { not: null } },
          data: { stockQuantity: { increment: order.quantity } },
        });
      }

      const updated = await tx.dairyProductOrder.updateMany({
        where: { id: order.id, userId: session.userId, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      });
      if (updated.count !== 1) throw new Error('ORDER_STATUS_CHANGED');
      return { success: true };
    });
    if (result.error) return { success: false, error: result.error };

    revalidateDairyPages();
    return { success: true };
  } catch (error) {
    console.error('Dairy product order cancellation error:', error?.code || error?.name || 'Unknown error');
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
      data: {
        ...parsed.data,
        active: formData.get('active') === 'on' && formData.get('archived') !== 'on',
      },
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
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.dairyProductOrder.findUnique({
        where: { id: orderId },
        select: { id: true, status: true, optionId: true, quantity: true, paymentStatus: true },
      });
      if (!order || !ORDER_TRANSITIONS[order.status]?.includes(nextStatus)) {
        return { error: 'This order cannot move to that status.' };
      }
      if (nextStatus === 'CONFIRMED' && order.paymentStatus !== 'SIMULATED') {
        return { error: 'Record the demo checkout before confirming this order.' };
      }

      const updated = await tx.dairyProductOrder.updateMany({
        where: { id: order.id, status: order.status },
        data: { status: nextStatus },
      });
      if (updated.count !== 1) return { error: 'The order changed. Refresh and try again.' };

      if (nextStatus === 'CANCELLED' && order.paymentStatus === 'SIMULATED') {
        await tx.dairyProductOption.updateMany({
          where: { id: order.optionId, stockQuantity: { not: null } },
          data: { stockQuantity: { increment: order.quantity } },
        });
      }

      return { success: true };
    });
    if (result.error) return { success: false, error: result.error };
    revalidateDairyPages();
    return { success: true };
  } catch (error) {
    console.error('Dairy product order status error:', error);
    return { success: false, error: 'Could not update the order status.' };
  }
}

export async function completeDairyProductPaymentAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') {
    return { success: false, error: 'Please log in as a customer to continue checkout.' };
  }

  const orderId = String(formData.get('orderId') || '');
  const paymentMethod = String(formData.get('paymentMethod') || '');
  if (!orderId || !PAYMENT_METHOD_NAMES[paymentMethod]) {
    return { success: false, error: 'Choose a valid payment method for this order.' };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.dairyProductOrder.findFirst({
        where: { id: orderId, userId: session.userId },
        select: { id: true, optionId: true, quantity: true, status: true, paymentStatus: true },
      });
      if (!order) return { error: 'This order could not be found.' };
      if (order.status !== 'PENDING') return { error: 'This order is no longer awaiting checkout.' };
      if (order.paymentStatus === 'SIMULATED') return { alreadyCompleted: true };

      const paymentUpdate = await tx.dairyProductOrder.updateMany({
        where: { id: order.id, userId: session.userId, paymentStatus: 'UNPAID', status: 'PENDING' },
        data: { paymentMethod, paymentStatus: 'SIMULATED' },
      });
      if (paymentUpdate.count !== 1) throw new Error('ORDER_CHECKOUT_CHANGED');

      const option = await tx.dairyProductOption.findFirst({
        where: { id: order.optionId, active: true, deliveryAvailable: true },
        select: { id: true, stockQuantity: true },
      });
      if (!option) throw new Error('ORDER_PRODUCT_UNAVAILABLE');

      if (option.stockQuantity !== null) {
        const stockUpdate = await tx.dairyProductOption.updateMany({
          where: { id: option.id, active: true, deliveryAvailable: true, stockQuantity: { gte: order.quantity } },
          data: { stockQuantity: { decrement: order.quantity } },
        });
        if (stockUpdate.count !== 1) throw new Error('ORDER_OUT_OF_STOCK');
      }

      return { success: true };
    });

    if (result.error) return { success: false, error: result.error };
    revalidateDairyPages();
    return { success: true, alreadyCompleted: Boolean(result.alreadyCompleted) };
  } catch (error) {
    const knownErrors = {
      ORDER_OUT_OF_STOCK: 'This pack just sold out. Please choose another pack.',
      ORDER_PRODUCT_UNAVAILABLE: 'This pack is no longer available for delivery.',
    };
    const code = error?.message;
    if (knownErrors[code]) return { success: false, error: knownErrors[code] };
    console.error('Dairy product checkout error:', error?.code || error?.name || 'Unknown error');
    return { success: false, error: 'The demo checkout could not be completed. Please try again.' };
  }
}

