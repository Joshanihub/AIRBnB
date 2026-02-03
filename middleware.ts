import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect admin routes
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
      if (!['super_admin', 'host'].includes(user.role)) {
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
  matcher: ['/admin/:path*'],
};
