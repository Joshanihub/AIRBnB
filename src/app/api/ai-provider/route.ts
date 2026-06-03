import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createSupabaseServerClient } from '@/utils/supabase/server';
import { getAiProviderConfig, setAiProviderConfig, AIProviderName } from '@/lib/ai/providerConfig';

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
    const body = await request.json();
    const provider = body.provider as AIProviderName | undefined;
    const model = typeof body.model === 'string' && body.model.trim().length > 0 ? body.model.trim() : undefined;

    if (!provider || !['openai', 'mistral'].includes(provider)) {
      return NextResponse.json({ error: 'Invalid provider selection' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const supabase = createSupabaseServerClient(cookieStore);
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

    if (authError || !authUser?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('role')
      .eq('supabase_auth_id', authUser.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Unable to verify Super Admin status' }, { status: 403 });
    }

    if (String(profile.role).toUpperCase() !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Super Admin access required' }, { status: 403 });
    }

    const savedConfig = await setAiProviderConfig({ provider, model });
    return NextResponse.json(savedConfig);
  } catch (error: any) {
    console.error('Failed to update AI provider config:', error);
    return NextResponse.json({ error: error?.message || 'Unable to update AI provider settings' }, { status: 500 });
  }
}
