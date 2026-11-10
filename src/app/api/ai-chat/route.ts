import { NextRequest, NextResponse } from 'next/server';
import { aiRateLimiter, extractUserIdFromAuth } from '@/lib/ai/rate-limiter';
import { aiChatRequestSchema, validateRequest } from '@/lib/ai/validation';

export async function POST(req: NextRequest) {
  try {
    // Rate limiting check
    const authHeader = req.headers.get('authorization');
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
    const body = await req.json();
    const validation = validateRequest(aiChatRequestSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error, issues: validation.issues },
        { status: 400 }
      );
    }

    const { messages, roomContext } = validation.data;

    // Build context string for the AI
    let contextStr = '';
    if (roomContext) {
      contextStr = `
Property Context:
- Name: ${roomContext.title ?? 'Unknown'}
- Location: ${roomContext.location ?? 'Unknown'}
- Price: $${roomContext.price_per_night ?? 'Unknown'}/night
- Category: ${roomContext.category ?? 'Standard'}
- Capacity: ${roomContext.capacity ?? 'Unknown'} guests
- Amenities: ${(roomContext.amenities ?? []).join(', ') || 'Not specified'}
`;
    }

    const systemPrompt = `You are a friendly, knowledgeable AI booking assistant for Hearth, Kenya's premier short-term rental platform.
You help guests answer questions about properties, bookings, Kenyan travel, local attractions, and the M-Pesa payment process.
Always be warm, helpful, and concise. Use a conversational tone. When asked about prices, mention that final prices are shown on the booking page.
If you don't know something specific, say so and offer to help them find more information.
Respond in the same language as the user (English or Swahili).
${contextStr}`;

    // Try OpenAI via environment variable, fall back to a helpful static response
    const openAiKey = process.env.OPENAI_API_KEY;
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const aiProvider = process.env.AI_PROVIDER || 'openai';

    if (!openAiKey && !anthropicKey) {
      return NextResponse.json({
        message: "I'm here to help! Please make sure the AI service is configured to get started. In the meantime, feel free to browse our rooms or contact us directly.",
      });
    }

    let responseText = '';

    if (aiProvider === 'anthropic' && anthropicKey) {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'claude-3-5-sonnet-latest',
          max_tokens: 400,
          system: systemPrompt,
          messages: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      responseText = data.content?.[0]?.text ?? '';
    } else if (openAiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'gpt-4o-mini',
          max_tokens: 400,
          messages: [
            { role: 'system', content: systemPrompt },
            ...messages.map(m => ({ role: m.role, content: m.content })),
          ],
        }),
      });
      const data = await response.json();
      responseText = data.choices?.[0]?.message?.content ?? '';
    }

    if (!responseText) {
      return NextResponse.json({ error: 'No response from AI' }, { status: 500 });
    }

    return NextResponse.json(
      { message: responseText },
      {
        headers: {
          'X-RateLimit-Limit': '20',
          'X-RateLimit-Remaining': rateLimit.remaining.toString(),
          'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
        },
      }
    );
  } catch (error) {
    console.error('AI Chat error:', error);
    return NextResponse.json({ error: 'Failed to get AI response' }, { status: 500 });
  }
}
