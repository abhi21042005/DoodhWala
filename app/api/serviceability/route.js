import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request) {
  const pinCode = new URL(request.url).searchParams.get('pin') || '';
  if (!/^\d{6}$/.test(pinCode)) {
    return NextResponse.json({ error: 'Enter a valid six-digit PIN code.' }, { status: 400 });
  }

  try {
    const postalResponse = await fetch(`https://api.postalpincode.in/pincode/${pinCode}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
    });
    if (!postalResponse.ok) throw new Error(`Postal lookup returned ${postalResponse.status}`);

    const [postalResult] = await postalResponse.json();
    const postOffices = Array.isArray(postalResult?.PostOffice)
      ? postalResult.PostOffice
        .filter((office) => office?.Name && office?.District && office?.State)
        .map((office) => ({
          name: office.Name.trim(),
          district: office.District.trim(),
          state: office.State.trim(),
          deliveryStatus: office.DeliveryStatus?.trim() || '',
        }))
      : [];

    if (postalResult?.Status?.toLowerCase() !== 'success' || postOffices.length === 0) {
      return NextResponse.json(
        { valid: false, error: 'We could not find a post office for this PIN code.' },
        { status: 404 }
      );
    }

    // Postal-valid PINs are enabled by default. A saved inactive service area is an explicit pause.
    let area = null;
    try {
      area = await prisma.serviceArea.findFirst({
        where: { pinCode },
        select: { active: true, areaName: true },
      });
    } catch (error) {
      console.error('PIN delivery override could not be checked:', error);
    }

    return NextResponse.json({
      valid: true,
      pinCode,
      postOffices,
      serviceable: area?.active !== false,
      serviceabilityChecked: true,
      serviceabilityReason: area?.active === false ? 'temporarily-disabled' : null,
      serviceAreaName: area?.areaName || null,
    });
  } catch (error) {
    console.error('Postal PIN lookup failed:', error);
    return NextResponse.json(
      { error: 'Location lookup is temporarily unavailable. Please try again.' },
      { status: 502 }
    );
  }
}
