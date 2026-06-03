export type AIProviderName = 'openai' | 'mistral';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIChatRequest {
  provider?: AIProviderName;
  model?: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface AIChatResponse {
  reply: string;
  provider: AIProviderName;
}

const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
const DEFAULT_MISTRAL_MODEL = 'mistral-7b-instant';

const getProviderFromEnv = (): AIProviderName => {
  const provider = process.env.NEXT_PUBLIC_AI_PROVIDER;
  if (provider === 'mistral') return 'mistral';
  return 'openai';
};

const getDefaultModel = (provider: AIProviderName): string => {
  const envModel = process.env.NEXT_PUBLIC_AI_MODEL;
  if (envModel) return envModel;
  return provider === 'mistral' ? DEFAULT_MISTRAL_MODEL : DEFAULT_OPENAI_MODEL;
};

const buildMistralPrompt = (messages: ChatMessage[]) => {
  const systemMessages = messages.filter((msg) => msg.role === 'system').map((msg) => msg.content).join('\n');
  const userMessages = messages.filter((msg) => msg.role === 'user').map((msg) => msg.content).join('\n');
  return `${systemMessages ? `${systemMessages}\n\n` : ''}User: ${userMessages}\nAssistant:`;
};

const parseMistralResponse = async (response: Response): Promise<string> => {
  const data = await response.json();
  if (!data || !Array.isArray(data.results)) {
    throw new Error('Invalid Mistral response format');
  }
  const text = data.results
    .map((result: any) => {
      if (Array.isArray(result.content)) {
        return result.content.map((chunk: any) => chunk.text || '').join('');
      }
      return '';
    })
    .join('');

  return text || 'Sorry, I could not generate a response.';
};

const parseOpenAIResponse = async (response: Response): Promise<string> => {
  const data = await response.json();
  if (!data || !Array.isArray(data.choices) || !data.choices[0]?.message?.content) {
    throw new Error('Invalid OpenAI response format');
  }
  return data.choices[0].message.content.trim();
};

const getProviderApiKey = (provider: AIProviderName): string => {
  if (provider === 'mistral') {
    const key = process.env.MISTRAL_API_KEY;
    if (!key) throw new Error('Missing MISTRAL_API_KEY for Mistral provider');
    return key;
  }

  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('Missing OPENAI_API_KEY for OpenAI provider');
  return key;
};

const getOpenAIEndpoint = (): string => {
  return process.env.OPENAI_API_BASE_URL || 'https://api.openai.com/v1/chat/completions';
};

const getMistralEndpoint = (model: string): string => {
  const baseUrl = process.env.MISTRAL_API_BASE_URL || 'https://api.mistral.ai/v1/models';
  return `${baseUrl.replace(/\/$/, '')}/${model}/infer`;
};

export async function sendAIChat(request: AIChatRequest): Promise<AIChatResponse> {
  const provider = request.provider || getProviderFromEnv();
  const model = request.model || getDefaultModel(provider);
  const temperature = request.temperature ?? 0.7;
  const maxTokens = request.maxTokens ?? 512;

  switch (provider) {
    case 'mistral': {
      const prompt = buildMistralPrompt(request.messages);
      const apiKey = getProviderApiKey('mistral');
      const response = await fetch(getMistralEndpoint(model), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          input: prompt,
          temperature,
          max_new_tokens: maxTokens,
          top_p: 0.95,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Mistral request failed: ${response.status} ${errorText}`);
      }

      const reply = await parseMistralResponse(response);
      return { reply, provider };
    }

    case 'openai':
    default: {
      const apiKey = getProviderApiKey('openai');
      const response = await fetch(getOpenAIEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: request.messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI request failed: ${response.status} ${errorText}`);
      }

      const reply = await parseOpenAIResponse(response);
      return { reply, provider };
    }
  }
}
