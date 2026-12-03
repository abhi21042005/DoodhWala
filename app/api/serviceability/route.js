import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request) {
  const pinCode = new URL(request.url).searchParams.get('pin') || '';
  if (!/^\d{6}$/.test(pinCode)) {
    return NextResponse.json({ error: 'Enter a valid six-digit PIN code.' }, { status: 400 });
  }

  try {
    const area = await prisma.serviceArea.findFirst({
      where: { pinCode, active: true },
      select: { pinCode: true, areaName: true },
    });
    return NextResponse.json({ serviceable: Boolean(area), areaName: area?.areaName || null });
  } catch (error) {
    console.error('Serviceability lookup failed:', error);
    return NextResponse.json({ error: 'Serviceability could not be checked right now.' }, { status: 500 });
  }
}
