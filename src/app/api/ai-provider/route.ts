import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAiProviderConfig, setAiProviderConfig, AIProviderName } from '@/lib/ai/providerConfig';
import { aiRateLimiter, extractUserIdFromAuth } from '@/lib/ai/rate-limiter';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:4000';

export async function GET() {
  try {
    const config = await getAiProviderConfig();
    return NextResponse.json(config);
  } catch (error: any) {
    console.error('Failed to load AI provider config:', error);
    return NextResponse.json({ error: 'Failed to load AI provider settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check - extract user ID from Authorization header first
    const authHeader = request.headers.get('authorization');
    const userId = extractUserIdFromAuth(authHeader);

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const rateLimit = aiRateLimiter.check(userId);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': rateLimit.retryAfter!.toString(),
            'X-RateLimit-Limit': '20',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
          },
        }
      );
    }

    const body = await request.json();
    const provider = body.provider as AIProviderName | undefined;
    const model = typeof body.model === 'string' && body.model.trim().length > 0 ? body.model.trim() : undefined;

    if (!provider || !['openai', 'mistral'].includes(provider)) {
      return NextResponse.json({ error: 'Invalid provider selection' }, { status: 400 });
    }

    // Get JWT token from cookies or Authorization header
    const cookieStore = await cookies();
    const token = cookieStore.get('bnb_token')?.value ||
      request.headers.get('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Verify user via backend API
    const userResponse = await fetch(`${BACKEND_API_URL}/api/v1/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!userResponse.ok) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const userData = await userResponse.json();
    const userRole = userData?.data?.user?.role;

    if (String(userRole).toUpperCase() !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Super Admin access required' }, { status: 403 });
    }

    const savedConfig = await setAiProviderConfig({ provider, model });
    return NextResponse.json(savedConfig);
  } catch (error: any) {
    console.error('Failed to update AI provider config:', error);
    return NextResponse.json({ error: error?.message || 'Unable to update AI provider settings' }, { status: 500 });
  }
}
