'use server';

import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { bottleReturnSchema, serviceAreaSchema, supportTicketSchema } from '@/lib/schemas';
import { revalidatePath } from 'next/cache';

export async function createSupportTicketAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') return { success: false, error: 'Sign in as a customer to contact support.' };
  const parsed = supportTicketSchema.safeParse({ subject: formData.get('subject'), message: formData.get('message') });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message || 'Check your message.' };

  try {
    await prisma.$transaction([
      prisma.supportTicket.create({ data: { userId: session.userId, ...parsed.data } }),
      prisma.notification.create({ data: { userId: session.userId, title: 'Support request received', message: 'Your message is in the support queue. The dairy team will review it.' } }),
    ]);
    revalidatePath('/dashboard/support');
    revalidatePath('/dashboard/notifications');
    revalidatePath('/admin/support');
    return { success: true };
  } catch (error) {
    console.error('Support request could not be saved:', error);
    return { success: false, error: 'Your message could not be saved. Please try again.' };
  }
}

export async function createBottleReturnAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'CUSTOMER') return { success: false, error: 'Sign in as a customer to request a bottle collection.' };
  const parsed = bottleReturnSchema.safeParse({ bottleCount: Number(formData.get('bottleCount')), note: formData.get('note') || '' });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message || 'Check the return details.' };

  try {
    await prisma.$transaction([
      prisma.bottleReturn.create({ data: { userId: session.userId, ...parsed.data } }),
      prisma.notification.create({ data: { userId: session.userId, title: 'Bottle return requested', message: `We received your request to return ${parsed.data.bottleCount} reusable bottles.` } }),
    ]);
    revalidatePath('/dashboard/bottles');
    revalidatePath('/dashboard/notifications');
    revalidatePath('/admin/bottles');
    return { success: true };
  } catch (error) {
    console.error('Bottle return could not be saved:', error);
    return { success: false, error: 'Your bottle return request could not be saved.' };
  }
}

export async function markNotificationsReadAction() {
  const session = await getSession();
  if (!session) return { success: false, error: 'Sign in to view notifications.' };
  try {
    await prisma.notification.updateMany({ where: { userId: session.userId, readAt: null }, data: { readAt: new Date() } });
    revalidatePath('/dashboard/notifications');
    return { success: true };
  } catch (error) {
    console.error('Notification update failed:', error);
    return { success: false, error: 'Notifications could not be marked as read.' };
  }
}

export async function updateSupportTicketStatusAction(ticketId, status) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  if (!['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(status)) return { success: false, error: 'Choose a valid ticket status.' };
  try {
    const ticket = await prisma.supportTicket.update({ where: { id: ticketId }, data: { status }, select: { userId: true, subject: true } });
    await prisma.notification.create({ data: { userId: ticket.userId, title: 'Support request updated', message: `The status of “${ticket.subject}” is now ${status.toLowerCase().replaceAll('_', ' ')}.` } });
    revalidatePath('/admin/support');
    revalidatePath('/dashboard/support');
    revalidatePath('/dashboard/notifications');
    return { success: true };
  } catch (error) {
    console.error('Support ticket status update failed:', error);
    return { success: false, error: 'The ticket could not be updated.' };
  }
}

export async function updateBottleReturnStatusAction(returnId, status) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  if (!['REQUESTED', 'COLLECTED', 'RECEIVED'].includes(status)) return { success: false, error: 'Choose a valid return status.' };
  try {
    const record = await prisma.bottleReturn.update({
      where: { id: returnId },
      data: { status, ...(status === 'RECEIVED' ? { receivedAt: new Date() } : {}) },
      select: { userId: true, bottleCount: true },
    });
    await prisma.notification.create({ data: { userId: record.userId, title: 'Bottle return status updated', message: `Your return of ${record.bottleCount} bottles is now ${status.toLowerCase()}.` } });
    revalidatePath('/admin/bottles');
    revalidatePath('/dashboard/bottles');
    revalidatePath('/dashboard/notifications');
    return { success: true };
  } catch (error) {
    console.error('Bottle return status update failed:', error);
    return { success: false, error: 'The bottle return could not be updated.' };
  }
}

export async function createServiceAreaAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  const parsed = serviceAreaSchema.safeParse({ pinCode: formData.get('pinCode'), areaName: formData.get('areaName') });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message || 'Check the service area.' };
  try {
    await prisma.serviceArea.create({ data: parsed.data });
    revalidatePath('/admin/service-areas');
    return { success: true };
  } catch (error) {
    console.error('Service area could not be created:', error);
    return { success: false, error: 'That PIN code is already listed or could not be saved.' };
  }
}

export async function toggleServiceAreaAction(pinCode, active) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  try {
    await prisma.serviceArea.update({ where: { pinCode }, data: { active: Boolean(active) } });
    revalidatePath('/admin/service-areas');
    return { success: true };
  } catch (error) {
    console.error('Service area update failed:', error);
    return { success: false, error: 'The service area could not be updated.' };
  }
}
