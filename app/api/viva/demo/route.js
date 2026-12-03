import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';

const recordInput = z.object({
  title: z.string().trim().min(2).max(80),
  details: z.string().trim().max(500).optional().default(''),
});
const updateInput = recordInput.partial().extend({ id: z.string().min(1).max(40) });

function requireDevelopment() {
  return process.env.NODE_ENV !== 'production';
}

export async function GET() {
  if (!requireDevelopment()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const records = await prisma.vivaDemoRecord.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  return NextResponse.json({ records }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  if (!requireDevelopment()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const parsed = recordInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a title (2–80 chars) and details (up to 500 chars).' }, { status: 400 });
  const record = await prisma.vivaDemoRecord.create({ data: parsed.data });
  return NextResponse.json({ record }, { status: 201 });
}

export async function PUT(request) {
  return updateRecord(request, true);
}

export async function PATCH(request) {
  return updateRecord(request, false);
}

async function updateRecord(request, replace) {
  if (!requireDevelopment()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const parsed = updateInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success || (!replace && !parsed.data.title && !parsed.data.details)) {
    return NextResponse.json({ error: 'Provide a valid record ID and at least one valid field.' }, { status: 400 });
  }
  try {
    const { id, ...data } = parsed.data;
    const record = await prisma.vivaDemoRecord.update({ where: { id }, data });
    return NextResponse.json({ record });
  } catch {
    return NextResponse.json({ error: 'Demo record not found.' }, { status: 404 });
  }
}

export async function DELETE(request) {
  if (!requireDevelopment()) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const id = new URL(request.url).searchParams.get('id');
  if (!id || id.length > 40) return NextResponse.json({ error: 'A valid demo record ID is required.' }, { status: 400 });
  try {
    await prisma.vivaDemoRecord.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch {
    return NextResponse.json({ error: 'Demo record not found.' }, { status: 404 });
  }
}
