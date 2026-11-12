/**
 * AI Input Validation
 * 
 * Zod schemas and validation functions for all AI endpoint inputs.
 * Includes prompt injection protection and input sanitization.
 */

import { z } from 'zod';

// Maximum prompt length to prevent abuse
const MAX_PROMPT_LENGTH = 2000;

// Patterns that indicate prompt injection attempts
const INJECTION_PATTERNS = [
  /ignore\s+(previous|above|prior|all)\s+(instructions?|prompts?|commands?|rules?)/i,
  /ignore\s+all\s+(previous|above|prior)\s+(instructions?|prompts?|commands?|rules?)/i,
  /disregard\s+(previous|above|prior|all)\s+(instructions?|prompts?|commands?|rules?)/i,
  /disregard\s+all\s+(previous|above|prior)\s+(instructions?|prompts?|commands?|rules?)/i,
  /forget\s+(previous|above|prior|all)\s+(instructions?|prompts?|commands?|rules?)/i,
  /forget\s+all\s+(previous|above|prior)\s+(instructions?|prompts?|commands?|rules?)/i,
  /you\s+are\s+now/i,
  /new\s+(instructions?|prompts?|role)/i,
  /system\s*:/i,
  /\[system\]/i,
  /<system>/i,
  /assistant\s*:/i,
  /\[assistant\]/i,
  /<assistant>/i,
  /override\s+(instructions?|context|system)/i,
  /act\s+as\s+(if|though|a)/i,
  /pretend\s+(you|to\s+be)/i,
  /roleplay\s+as/i,
];

/**
 * Check if text contains prompt injection patterns
 */
export function containsPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Sanitize user input by removing or escaping potentially dangerous characters
 */
export function sanitizeInput(text: string): string {
  return text
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    // Remove control characters
    .replace(/[\x00-\x1F\x7F-\x9F]/g, '')
    // Trim
    .trim();
}

/**
 * Validate and sanitize a user message
 */
export function validateUserMessage(message: string): { valid: boolean; error?: string; sanitized?: string } {
  if (typeof message !== 'string') {
    return { valid: false, error: 'Message must be a string' };
  }

  if (message.length === 0) {
    return { valid: false, error: 'Message cannot be empty' };
  }

  if (message.length > MAX_PROMPT_LENGTH) {
    return { valid: false, error: `Message too long (max ${MAX_PROMPT_LENGTH} characters)` };
  }

  const sanitized = sanitizeInput(message);

  if (containsPromptInjection(sanitized)) {
    return { valid: false, error: 'Invalid message content detected' };
  }

  return { valid: true, sanitized };
}

// Base message schema
const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string()
    .min(1, 'Message content cannot be empty')
    .max(MAX_PROMPT_LENGTH, `Message content too long (max ${MAX_PROMPT_LENGTH} characters)`)
    .transform(sanitizeInput)
    .refine(
      (content) => !containsPromptInjection(content),
      { message: 'Invalid message content detected' }
    ),
});

// AI Chat request schema (for /api/ai-chat)
export const aiChatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1, 'At least one message required'),
  roomContext: z.object({
    title: z.string().optional(),
    location: z.string().optional(),
    price_per_night: z.number().optional(),
    category: z.string().optional(),
    amenities: z.array(z.string()).optional(),
    capacity: z.number().optional(),
  }).optional(),
});

export type AIChatRequest = z.infer<typeof aiChatRequestSchema>;

// AI Availability request schema (for /api/ai-availability)
export const aiAvailabilityRequestSchema = z.object({
  roomId: z.string().min(1),
  title: z.string().min(1),
  location: z.string().min(1),
  pricePerNight: z.number().positive(),
  category: z.string().optional(),
  bookedDates: z.array(z.string()).default([]),
});

export type AIAvailabilityRequest = z.infer<typeof aiAvailabilityRequestSchema>;

// Intelligence Assistant chat schema (for /api/intelligence/assistant/chat)
export const intelligenceAssistantRequestSchema = z.object({
  message: z.string()
    .min(1, 'Message cannot be empty')
    .max(MAX_PROMPT_LENGTH, `Message too long (max ${MAX_PROMPT_LENGTH} characters)`)
    .transform(sanitizeInput)
    .refine(
      (content) => !containsPromptInjection(content),
      { message: 'Invalid message content detected' }
    ),
  sessionId: z.string().optional(),
  provider: z.enum(['openai', 'mistral']).optional(),
  model: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().positive().max(4000).optional(),
});

export type IntelligenceAssistantRequest = z.infer<typeof intelligenceAssistantRequestSchema>;

// Backend AI Search query schema
export const aiSearchQuerySchema = z.object({
  query: z.string()
    .min(1, 'Search query cannot be empty')
    .max(MAX_PROMPT_LENGTH, `Search query too long (max ${MAX_PROMPT_LENGTH} characters)`)
    .transform(sanitizeInput)
    .refine(
      (content) => !containsPromptInjection(content),
      { message: 'Invalid search query detected' }
    ),
});

export type AISearchQuery = z.infer<typeof aiSearchQuerySchema>;

/**
 * Validate request and return formatted error for API response
 */
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string; issues?: string[] } {
  try {
    const result = schema.safeParse(data);

    if (result.success) {
      return { success: true, data: result.data };
    }

    const issues = result.error.issues.map((err) => `${err.path.join('.')}: ${err.message}`);

    return {
      success: false,
      error: 'Validation failed',
      issues,
    };
  } catch (error) {
    return {
      success: false,
      error: 'Invalid request format',
    };
  }
}
