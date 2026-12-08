// proxy.js - Next 16 successor to middleware for route protection and RBAC
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'doodhwala-session';

function getSigningSecret() {
  const configuredSecret = process.env.JWT_SECRET;
  if (!configuredSecret && process.env.NODE_ENV === 'production') return null;
  return new TextEncoder().encode(configuredSecret || 'local-only-doodhwala-development-secret-change-before-deploy');
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  let session = null;
  if (token) {
    try {
      const secret = getSigningSecret();
      if (!secret) throw new Error('JWT_SECRET is required in production.');
      const { payload } = await jwtVerify(token, secret);
      session = payload;
    } catch {
      session = null;
    }
  }

  const isPublicRoute =
    pathname === '/' ||
    pathname === '/plans' ||
    pathname === '/how-it-works' ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/uploads');

  const isAuthRoute = pathname === '/login' || pathname === '/register';
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isPartnerRoute = pathname.startsWith('/delivery-partner');

  // redirect authenticated users away from /login & /register
  if (isAuthRoute && session) {
    const redirectUrl = session.role === 'ADMIN' ? '/admin' : session.role === 'DELIVERY_PARTNER' ? '/delivery-partner' : '/dashboard';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // protect dashboard routes
  if (isDashboardRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }
  if (isDashboardRoute && session?.role !== 'CUSTOMER') {
    const redirectUrl = session?.role === 'ADMIN' ? '/admin' : '/delivery-partner';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // protect admin routes
  if (isAdminRoute) {
    if (!session) {
      const loginUrl = new URL('/admin-login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL(session.role === 'DELIVERY_PARTNER' ? '/delivery-partner' : '/dashboard', request.url));
    }
  }

  if (isPartnerRoute) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== 'DELIVERY_PARTNER') {
      return NextResponse.redirect(new URL(session.role === 'ADMIN' ? '/admin' : '/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

export default proxy;

