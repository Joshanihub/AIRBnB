import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

const getSupabasePublicKey = () =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isConfigured = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = getSupabasePublicKey();

  return Boolean(
    supabaseUrl &&
      supabaseKey &&
      !supabaseUrl.includes('your-project-ref') &&
      !supabaseKey.includes('your-supabase'),
  );
};

export const createSupabaseServerClientForMiddleware = (
  request: NextRequest,
) => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = getSupabasePublicKey();

  // Avoid crashing the app/middleware module if Supabase env vars are not set.
  // Auth-dependent flows should handle missing configuration at runtime.
  if (!isConfigured() || !supabaseUrl || !supabaseKey) {
    return null;
  }

  // Create an unmodified response that we can mutate when Supabase sets cookies.
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  return { supabase, response };
};

export const createSupabaseMiddlewareResponse = (request: NextRequest) => {
  const result = createSupabaseServerClientForMiddleware(request);
  return result?.response ?? NextResponse.next();
};
