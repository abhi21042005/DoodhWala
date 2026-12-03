'use server';

import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { milkBatchSchema } from '@/lib/schemas';
import { revalidatePath } from 'next/cache';

const BATCH_STATUSES = ['AVAILABLE', 'IN_DELIVERY', 'DELIVERED', 'RECALLED'];

export async function createMilkBatchAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };

  const temperatureValue = formData.get('temperatureC');
  const parsed = milkBatchSchema.safeParse({
    sourceFarm: formData.get('sourceFarm'),
    milkVariety: formData.get('milkVariety'),
    collectionDate: formData.get('collectionDate'),
    packagingDate: formData.get('packagingDate'),
    temperatureC: temperatureValue ? Number(temperatureValue) : null,
    qualityInfo: formData.get('qualityInfo') || '',
    isDemonstration: formData.get('isDemonstration') === 'on',
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message || 'Check the batch details.' };

  const product = await prisma.milkProduct.findFirst({
    where: { name: parsed.data.milkVariety, active: true },
    select: { id: true },
  });
  if (!product) return { success: false, error: 'Choose an active milk variety from the catalog.' };

  try {
    const batch = await prisma.milkBatch.create({
      data: {
        sourceFarm: parsed.data.sourceFarm,
        milkVariety: parsed.data.milkVariety,
        collectionDate: new Date(`${parsed.data.collectionDate}T00:00:00+05:30`),
        packagingDate: new Date(`${parsed.data.packagingDate}T00:00:00+05:30`),
        temperatureC: parsed.data.temperatureC ?? null,
        qualityInfo: parsed.data.qualityInfo || '',
        isDemonstration: parsed.data.isDemonstration || false,
      },
      select: { id: true },
    });
    revalidatePath('/admin/milk-passport');
    revalidatePath(`/milk-passport/${batch.id}`);
    return { success: true, batchId: batch.id };
  } catch (error) {
    console.error('Milk batch creation failed:', error);
    return { success: false, error: 'The batch could not be saved.' };
  }
}

export async function updateMilkBatchStatusAction(batchId, status) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  if (!BATCH_STATUSES.includes(status)) return { success: false, error: 'Choose a valid batch status.' };

  try {
    await prisma.milkBatch.update({ where: { id: batchId }, data: { status } });
    revalidatePath('/admin/milk-passport');
    revalidatePath(`/milk-passport/${batchId}`);
    return { success: true };
  } catch (error) {
    console.error('Milk batch status update failed:', error);
    return { success: false, error: 'The batch status could not be updated.' };
  }
}

export async function linkDeliveryToBatchAction(formData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return { success: false, error: 'Admin access is required.' };
  const deliveryId = String(formData.get('deliveryId') || '');
  const milkBatchId = String(formData.get('milkBatchId') || '');
  if (!deliveryId || !milkBatchId) return { success: false, error: 'Choose a delivery and a batch.' };

  try {
    await prisma.delivery.update({ where: { id: deliveryId }, data: { milkBatchId } });
    await prisma.milkBatch.update({ where: { id: milkBatchId }, data: { status: 'IN_DELIVERY' } });
    revalidatePath('/admin/milk-passport');
    revalidatePath('/dashboard/calendar');
    return { success: true };
  } catch (error) {
    console.error('Milk batch delivery link failed:', error);
    return { success: false, error: 'That delivery and batch could not be linked.' };
  }
}
