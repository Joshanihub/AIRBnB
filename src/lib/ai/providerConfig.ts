import { promises as fs } from 'fs';
import path from 'path';

export type AIProviderName = 'openai' | 'mistral';

export interface AIProviderConfig {
  provider: AIProviderName;
  model?: string;
  updatedAt?: string;
}

export const DEFAULT_AI_PROVIDER_CONFIG: AIProviderConfig = {
  provider: 'openai',
  model: undefined,
};

const getEnvAiProviderConfig = (): AIProviderConfig => ({
  provider: process.env.NEXT_PUBLIC_AI_PROVIDER === 'mistral' ? 'mistral' : 'openai',
  model: process.env.NEXT_PUBLIC_AI_MODEL || undefined,
});

const getConfigFilePath = () => {
  const configDir = path.join(process.cwd(), 'data');
  return path.join(configDir, 'ai-provider-config.json');
};

export async function getAiProviderConfig(): Promise<AIProviderConfig> {
  const configPath = getConfigFilePath();

  try {
    const fileContents = await fs.readFile(configPath, 'utf-8');
    const parsed = JSON.parse(fileContents) as AIProviderConfig;
    return {
      provider: parsed.provider || DEFAULT_AI_PROVIDER_CONFIG.provider,
      model: parsed.model,
      updatedAt: parsed.updatedAt,
    };
  } catch (error) {
    return getEnvAiProviderConfig();
  }
}

export async function setAiProviderConfig(config: AIProviderConfig): Promise<AIProviderConfig> {
  const configPath = getConfigFilePath();
  const configDir = path.dirname(configPath);

  await fs.mkdir(configDir, { recursive: true });
  const savedConfig = {
    ...DEFAULT_AI_PROVIDER_CONFIG,
    ...config,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(configPath, JSON.stringify(savedConfig, null, 2), 'utf-8');
  return savedConfig;
}
