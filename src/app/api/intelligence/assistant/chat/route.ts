import { NextRequest, NextResponse } from 'next/server';
import { sendAIChat, ChatMessage, AIProviderName } from '@/lib/ai/providers';
import { getAiProviderConfig } from '@/lib/ai/providerConfig';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, sessionId, provider, model, temperature, maxTokens } = body as {
      message?: string;
      sessionId?: string;
      provider?: AIProviderName;
      model?: string;
      temperature?: number;
      maxTokens?: number;
    };

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid message' }, { status: 400 });
    }

    const config = await getAiProviderConfig();
    const selectedProvider = provider || config.provider || (process.env.NEXT_PUBLIC_AI_PROVIDER as AIProviderName) || 'openai';
    const selectedModel = model || config.model;

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a travel and booking assistant for the BNB app. Answer user questions concisely, helpfully, and suggest relevant stays or experiences when appropriate.',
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

    return NextResponse.json({
      reply: aiResponse.reply,
      provider: aiResponse.provider,
    });
  } catch (error: any) {
    console.error('AI assistant error:', error);
    return NextResponse.json({
      error: error?.message || 'Unable to generate AI response at this time.',
    }, { status: 500 });
  }
}
