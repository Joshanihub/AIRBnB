import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  console.log('🔍 Middleware checking path:', pathname);

  // Protect super-admin-login - redirect to gatekeeper
  if (pathname === '/super-admin-login') {
    console.log('🔐 Redirecting super-admin-login to gatekeeper');
    return NextResponse.redirect(new URL('/gatekeeper', request.url));
  }

  // Protect super-admin routes - redirect to gatekeeper
  if (pathname.startsWith('/super-admin') && pathname !== '/super-admin-login') {
    console.log('🔐 Redirecting super-admin route to super-admin-login');
    return NextResponse.redirect(new URL('/super-admin-login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/super-admin/:path*'],
};
