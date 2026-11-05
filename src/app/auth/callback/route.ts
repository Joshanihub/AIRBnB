import { NextResponse, type NextRequest } from 'next/server';

/**
 * OAuth callback route - no longer used with JWT authentication
 * Kept for backward compatibility, redirects to login
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const redirectTo = requestUrl.searchParams.get('redirect') || '/login';

  return NextResponse.redirect(new URL(redirectTo, request.url));
}
