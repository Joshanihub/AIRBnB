// Type declaration for openai module
// The openai package includes its own types, but TypeScript may not find them
declare module 'openai' {
  export default class OpenAI {
    constructor(config?: { apiKey?: string; baseURL?: string });
    chat: {
      completions: {
        create(params: any): Promise<any>;
      };
    };
  }
}
