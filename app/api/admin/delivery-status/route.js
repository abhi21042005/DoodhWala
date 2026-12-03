import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { completeDelivery } from '@/lib/delivery-completion';

const ALLOWED_IMAGES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

export async function POST(request) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  let savedFile = null;
  try {
    const formData = await request.formData();
    const deliveryId = String(formData.get('deliveryId') || '');
    const status = String(formData.get('status') || '');
    const note = String(formData.get('note') || '').trim().slice(0, 300);
    const proofFile = formData.get('proof');
    if (!deliveryId || !['DELIVERED', 'FAILED'].includes(status)) {
      return NextResponse.json({ error: 'A delivery ID and valid status are required.' }, { status: 400 });
    }
    if (status === 'FAILED' && note.length < 3) {
      return NextResponse.json({ error: 'Add a short reason for the failed delivery.' }, { status: 400 });
    }

    let proofUrl = null;
    if (proofFile && typeof proofFile === 'object' && proofFile.size > 0) {
      const extension = ALLOWED_IMAGES.get(proofFile.type);
      if (!extension || proofFile.size > MAX_PROOF_BYTES) {
        return NextResponse.json({ error: 'Use a JPEG, PNG, or WebP photo up to 5 MB.' }, { status: 400 });
      }
      const fileName = `proof-${randomUUID()}.${extension}`;
      const uploadDirectory = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDirectory, { recursive: true });
      await writeFile(path.join(uploadDirectory, fileName), Buffer.from(await proofFile.arrayBuffer()), { flag: 'wx' });
      savedFile = path.join(uploadDirectory, fileName);
      proofUrl = `/uploads/${fileName}`;
    }

    const result = await completeDelivery(deliveryId, { status, note, proofUrl });
    if (!result.success) {
      if (savedFile) await unlink(savedFile).catch(() => {});
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    revalidatePath('/admin');
    revalidatePath('/dashboard/calendar');
    revalidatePath('/dashboard/wallet');
    revalidatePath('/dashboard/notifications');
    revalidatePath('/delivery-partner');
    return NextResponse.json({ success: true, billed: result.billed });
  } catch (error) {
    if (savedFile) await unlink(savedFile).catch(() => {});
    console.error('Delivery completion failed:', error);
    return NextResponse.json({ error: 'The delivery could not be updated.' }, { status: 500 });
  }
}
