import { NextResponse } from 'next/server';

const COOKIE_NAME = 'doodhwala-viva-preference';

function disabled() {
  return process.env.NODE_ENV === 'production'
    ? NextResponse.json({ error: 'Not found' }, { status: 404 })
    : null;
}

export async function GET(request) {
  const blocked = disabled();
  if (blocked) return blocked;
  return NextResponse.json({ value: request.cookies.get(COOKIE_NAME)?.value || null });
}

export async function POST(request) {
  const blocked = disabled();
  if (blocked) return blocked;
  const body = await request.json().catch(() => ({}));
  if (!['milk-green', 'night-farm'].includes(body.value)) return NextResponse.json({ error: 'Choose a safe demo preference.' }, { status: 400 });
  const response = NextResponse.json({ saved: true });
  response.cookies.set(COOKIE_NAME, body.value, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 3600, path: '/' });
  return response;
}

export async function DELETE() {
  const blocked = disabled();
  if (blocked) return blocked;
  const response = NextResponse.json({ deleted: true });
  response.cookies.set(COOKIE_NAME, '', { httpOnly: true, sameSite: 'strict', maxAge: 0, path: '/' });
  return response;
}
