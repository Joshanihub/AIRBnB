import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  console.log('🔍 Middleware checking path:', pathname);

  // Protect gatekeeper page - only allow access via keyboard shortcut or direct navigation
  // but require proper session context
  if (pathname === '/gatekeeper') {
    console.log('✅ Allowing access to gatekeeper page');
    return NextResponse.next();
  }

  // Gatekeeper protection for Super Admin Login page
  if (pathname === '/super-admin-login') {
    console.log('🔐 Checking super-admin-login access');
    const gatekeeperToken = request.cookies.get('super_admin_gatekeeper')?.value;
    console.log('🔑 Gatekeeper token:', gatekeeperToken ? 'EXISTS' : 'MISSING');
    
    if (!gatekeeperToken) {
      console.log('❌ No gatekeeper token, redirecting to gatekeeper');
      return NextResponse.redirect(new URL('/gatekeeper', request.url));
    }
    
    // Verify gatekeeper token
    if (gatekeeperToken !== 'dev-gatekeeper-secret-key-2024') {
      console.log('❌ Invalid gatekeeper token, redirecting to gatekeeper');
      return NextResponse.redirect(new URL('/gatekeeper', request.url));
    }
    
    console.log('✅ Gatekeeper token valid, allowing access');
  }

  // Allow access to login pages
  if (pathname === '/login') {
    return NextResponse.next();
  }

  // Protect Super Admin routes - ONLY Super Admins allowed
  if (pathname.startsWith('/super-admin')) {
    const token = request.cookies.get('admin_token')?.value || request.cookies.get('bnb_token')?.value;
    const userCookie = request.cookies.get('admin_user')?.value || request.cookies.get('bnb_user')?.value;

    if (!token || !userCookie) {
      const loginUrl = new URL('/super-admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const user = JSON.parse(decodeURIComponent(userCookie));
      // Normalize role to lowercase for comparison
      const userRole = user.role?.toLowerCase();
      if (userRole !== 'super_admin') {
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
      const user = JSON.parse(decodeURIComponent(userCookie));
      // CRITICAL: Super Admins should NOT access /admin routes
      // Normalize role to lowercase for comparison
      const userRole = user.role?.toLowerCase();
      if (userRole !== 'host') {
        // If it's a super admin, redirect to super-admin console instead of regular login
        if (userRole === 'super_admin') {
          const superAdminUrl = new URL('/super-admin', request.url);
          return NextResponse.redirect(superAdminUrl);
        }
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('admin', 'true');
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
      }
    } catch (e) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('admin', 'true');
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
