import { NextResponse } from 'next/server';
import { destroySession, getSession } from '@/lib/session';
import prisma from '@/lib/prisma';

// route handler: GET /api/auth/me
// returns authenticated user profile & balance or 401
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        area: true,
        address: true,
        photoUrl: true,
        walletBalance: true,
      },
    });

    if (!user) {
      await destroySession();
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Failed to load authenticated user:', error);
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

