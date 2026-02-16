import { Response } from 'express';
import { getErrorMessage, SupportedLanguage } from '../config/i18n';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  code?: string;
  language?: string;
}

export const createSuccessResponse = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): Response => {
  const language = (res.req as any).language || 'en';
  
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    language,
    timestamp: new Date().toISOString()
  } as ApiResponse<T>);
};

export const createErrorResponse = (
  res: Response,
  messageKey: string,
  statusCode: number = 400,
  code?: string,
  details?: any
): Response => {
  const language = (res.req as any).language || 'en';
  const message = getErrorMessage(messageKey, language as SupportedLanguage);
  
  return res.status(statusCode).json({
    success: false,
    message,
    error: messageKey,
    code,
    details,
    language,
    timestamp: new Date().toISOString()
  } as ApiResponse);
};

export const createValidationErrorResponse = (
  res: Response,
  errors: any[],
  messageKey: string = 'validation.failed'
): Response => {
  const language = (res.req as any).language || 'en';
  const message = getErrorMessage(messageKey, language as SupportedLanguage);
  
  return res.status(400).json({
    success: false,
    message,
    error: messageKey,
    code: 'VALIDATION_ERROR',
    details: errors,
    language,
    timestamp: new Date().toISOString()
  } as ApiResponse);
};

export const createPaginatedResponse = <T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
  message: string = 'Data retrieved successfully'
): Response => {
  const language = (res.req as any).language || 'en';
  
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    },
    language,
    timestamp: new Date().toISOString()
  } as ApiResponse);
};
