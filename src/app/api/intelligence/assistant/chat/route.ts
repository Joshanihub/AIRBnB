import { NextRequest, NextResponse } from 'next/server';
import { sendAIChat, ChatMessage, AIProviderName } from '@/lib/ai/providers';
import { getAiProviderConfig } from '@/lib/ai/providerConfig';
import { aiRateLimiter, extractUserIdFromAuth } from '@/lib/ai/rate-limiter';
import { intelligenceAssistantRequestSchema, validateRequest } from '@/lib/ai/validation';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const authHeader = request.headers.get('authorization');
    const userId = extractUserIdFromAuth(authHeader);

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required for AI features' }, { status: 401 });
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

    // Input validation
    const body = await request.json();
    const validation = validateRequest(intelligenceAssistantRequestSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error, issues: validation.issues },
        { status: 400 }
      );
    }

    const { message, sessionId, provider, model, temperature, maxTokens } = validation.data;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid message' }, { status: 400 });
    }

    const config = await getAiProviderConfig();
    const selectedProvider = provider || config.provider || (process.env.NEXT_PUBLIC_AI_PROVIDER as AIProviderName) || 'openai';
    const selectedModel = model || config.model;

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a travel and booking assistant for Hearth. Answer user questions concisely, helpfully, and suggest relevant stays or experiences when appropriate.',
      },
      {
        role: 'user',
        content: message,
      },
    ];

    const aiResponse = await sendAIChat({
      provider: selectedProvider,
      model: selectedModel,
      messages,
      temperature,
      maxTokens,
    });

    return NextResponse.json(
      {
        reply: aiResponse.reply,
        provider: aiResponse.provider,
      },
      {
        headers: {
          'X-RateLimit-Limit': '20',
          'X-RateLimit-Remaining': rateLimit.remaining.toString(),
          'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
        },
      }
    );
  } catch (error: any) {
    console.error('AI assistant error:', error);
    return NextResponse.json({
      error: error?.message || 'Unable to generate AI response at this time.',
    }, { status: 500 });
  }
}
