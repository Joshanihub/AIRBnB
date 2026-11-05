import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/rooms',
  '/services',
  '/experiences',
  '/explore',
  '/search',
  '/api/public',
  '/api/placeholder',
];

const PROTECTED_PREFIXES = [
  '/admin',
  '/host',
  '/super-admin',
  '/profile',
  '/my-bookings',
  '/checkout',
  '/booking',
  '/saved',
  '/messaging',
  '/chat',
  '/security',
  '/subscription',
  '/reviews/submit',
  '/support/emergency',
];

const isPublicRoute = (pathname: string) =>
  PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));

const isProtectedRoute = (pathname: string) =>
  PROTECTED_PREFIXES.some((route) => pathname === route || pathname.startsWith(`${route}/`));

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  // Allow public routes
  if (!isProtectedRoute(pathname) || isPublicRoute(pathname)) {
    return response;
  }

  // Check for JWT token in cookies or Authorization header
  const token = request.cookies.get('bnb_token')?.value ||
    request.headers.get('Authorization')?.replace('Bearer ', '');

  if (!token) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // Token validation happens at the backend API level
  // Middleware only checks for token presence
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
