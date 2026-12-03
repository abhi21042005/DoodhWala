'use server';

import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { deliveryAssignmentSchema, deliveryOutcomeSchema, deliveryPartnerSchema } from '@/lib/schemas';
import { completeDelivery } from '@/lib/delivery-completion';
import { revalidatePath } from 'next/cache';

export async function createDeliveryPartnerAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  const parsed = deliveryPartnerSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    password: formData.get('password'),
    area: formData.get('area'),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message || 'Check the delivery partner details.' };

  try {
    const { password, ...profile } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 12);
    const partner = await prisma.user.create({ data: { ...profile, passwordHash, role: 'DELIVERY_PARTNER', walletBalance: 0 }, select: { id: true } });
    revalidatePath('/admin/delivery-partners');
    return { success: true, partnerId: partner.id };
  } catch (error) {
    console.error('Delivery partner could not be created:', error);
    return { success: false, error: 'That phone or email may already be registered.' };
  }
}

export async function assignDeliveryAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  const parsed = deliveryAssignmentSchema.safeParse({ deliveryId: formData.get('deliveryId'), driverId: formData.get('driverId') });
  if (!parsed.success) return { success: false, error: 'Choose a delivery and a partner.' };

  try {
    const [delivery, partner] = await Promise.all([
      prisma.delivery.findUnique({ where: { id: parsed.data.deliveryId }, select: { id: true, status: true, subscription: { select: { userId: true } } } }),
      prisma.user.findFirst({ where: { id: parsed.data.driverId, role: 'DELIVERY_PARTNER' }, select: { id: true, name: true } }),
    ]);
    if (!delivery || !partner || !['SCHEDULED', 'OUT_FOR_DELIVERY'].includes(delivery.status)) {
      return { success: false, error: 'Only a prepared, open delivery can be assigned to an active partner.' };
    }

    await prisma.$transaction([
      prisma.deliveryAssignment.upsert({
        where: { deliveryId: delivery.id },
        update: { driverId: partner.id, status: 'ASSIGNED', failureReason: '', completedAt: null, assignedAt: new Date() },
        create: { driverId: partner.id, deliveryId: delivery.id },
      }),
      prisma.delivery.update({ where: { id: delivery.id }, data: { status: 'OUT_FOR_DELIVERY', note: `Assigned to ${partner.name}` } }),
      prisma.notification.create({ data: { userId: partner.id, title: 'New delivery assigned', message: 'A delivery has been added to your route.' } }),
    ]);
    revalidatePath('/admin');
    revalidatePath('/admin/delivery-partners');
    revalidatePath('/delivery-partner');
    return { success: true };
  } catch (error) {
    console.error('Delivery assignment failed:', error);
    return { success: false, error: 'The delivery could not be assigned.' };
  }
}

export async function completeAssignedDeliveryAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'DELIVERY_PARTNER') return { success: false, error: 'Sign in with a delivery partner account.' };
  const parsed = deliveryOutcomeSchema.safeParse({
    assignmentId: formData.get('assignmentId'),
    status: formData.get('status'),
    failureReason: formData.get('failureReason') || '',
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message || 'Check the delivery result.' };

  try {
    const assignment = await prisma.deliveryAssignment.findFirst({
      where: { id: parsed.data.assignmentId, driverId: session.userId, status: 'ASSIGNED' },
      select: { id: true, deliveryId: true },
    });
    if (!assignment) return { success: false, error: 'This stop is no longer assigned to your route.' };

    const result = await completeDelivery(assignment.deliveryId, {
      status: parsed.data.status,
      note: parsed.data.status === 'FAILED' ? parsed.data.failureReason : 'Delivered by assigned partner',
    });
    revalidatePath('/delivery-partner');
    revalidatePath('/admin');
    revalidatePath('/admin/analytics');
    revalidatePath('/dashboard/calendar');
    revalidatePath('/dashboard/wallet');
    revalidatePath('/dashboard/notifications');
    return result;
  } catch (error) {
    console.error('Partner delivery completion failed:', error);
    return { success: false, error: 'The delivery result could not be saved.' };
  }
}
