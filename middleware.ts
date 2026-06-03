import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClientForMiddleware } from '@/utils/supabase/middleware';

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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const supabaseResult = createSupabaseServerClientForMiddleware(request);
  const response = supabaseResult?.response ?? NextResponse.next();

  if (!isProtectedRoute(pathname) || isPublicRoute(pathname)) {
    return response;
  }

  if (!supabaseResult) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(pathname)}&error=supabase_not_configured`;
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  const {
    data: { user },
  } = await supabaseResult.supabase.auth.getUser();

  if (!user) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
