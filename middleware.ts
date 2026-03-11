import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Unified authentication middleware - no more complex role checking
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  const publicRoutes = ['/login', '/super-admin-login', '/api/auth', '/api/public'];
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Check for authentication
  const token = request.cookies.get('bnb_token')?.value;
  const userCookie = request.cookies.get('bnb_user')?.value;

  if (!token || !userCookie) {
    const redirectUrl = pathname !== '/login' 
      ? `/login?redirect=${encodeURIComponent(pathname)}`
      : '/login';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // User is authenticated, allow access
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
