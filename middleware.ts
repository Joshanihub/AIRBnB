import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow access to login pages
  if (pathname === '/login' || pathname === '/super-admin-login') {
    return NextResponse.next();
  }

  // Protect Super Admin routes - ONLY Super Admins allowed
  if (pathname.startsWith('/super-admin')) {
    const token = request.cookies.get('bnb_token')?.value;
    const userCookie = request.cookies.get('bnb_user')?.value;

    if (!token || !userCookie) {
      const loginUrl = new URL('/super-admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const user = JSON.parse(userCookie);
      if (user.role !== 'super_admin') {
        const loginUrl = new URL('/super-admin-login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
      }
    } catch (e) {
      const loginUrl = new URL('/super-admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect Host Admin routes - ONLY Hosts allowed (Super Admins blocked)
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('bnb_token')?.value;
    const userCookie = request.cookies.get('bnb_user')?.value;

    if (!token || !userCookie) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('admin', 'true');
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const user = JSON.parse(userCookie);
      // CRITICAL: Super Admins should NOT access /admin routes
      if (user.role !== 'host') {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('admin', 'true');
        return NextResponse.redirect(loginUrl);
      }
    } catch (e) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('admin', 'true');
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/super-admin/:path*'],
};
