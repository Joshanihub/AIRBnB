/**
 * AI Input Validation Middleware for Backend
 * 
 * Validates and sanitizes AI inputs, protects against prompt injection
 */

import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

const MAX_PROMPT_LENGTH = 2000;

const INJECTION_PATTERNS = [
  /ignore\s+(previous|above|prior)\s+(instructions?|prompts?|commands?)/i,
  /disregard\s+(previous|above|prior)\s+(instructions?|prompts?|commands?)/i,
  /forget\s+(previous|above|prior)\s+(instructions?|prompts?|commands?)/i,
  /you\s+are\s+now/i,
  /new\s+(instructions?|prompts?|role)/i,
  /system\s*:/i,
  /\[system\]/i,
  /<system>/i,
  /assistant\s*:/i,
  /\[assistant\]/i,
  /<assistant>/i,
  /override\s+(instructions?|context|system)/i,
  /act\s+as\s+(if|though)/i,
  /pretend\s+(you|to\s+be)/i,
  /roleplay\s+as/i,
];

function containsPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

function sanitizeInput(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\x00-\x1F\x7F-\x9F]/g, '')
    .trim();
}

export function validateAISearchQuery(req: AuthRequest, res: Response, next: NextFunction): void {
  const { query } = req.body;

  if (!query || typeof query !== 'string') {
    res.status(400).json({ message: 'Search query is required and must be a string' });
    return;
  }

  if (query.length === 0) {
    res.status(400).json({ message: 'Search query cannot be empty' });
    return;
  }

  if (query.length > MAX_PROMPT_LENGTH) {
    res.status(400).json({ message: `Search query too long (max ${MAX_PROMPT_LENGTH} characters)` });
    return;
  }

  const sanitized = sanitizeInput(query);

  if (containsPromptInjection(sanitized)) {
    res.status(400).json({ message: 'Invalid search query detected' });
    return;
  }

  // Replace query with sanitized version
  req.body.query = sanitized;
  next();
}
