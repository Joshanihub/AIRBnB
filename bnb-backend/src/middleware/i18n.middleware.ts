import { Request, Response, NextFunction } from 'express';

const SUPPORTED_LANGUAGES = ['en', 'es', 'fr', 'zh', 'de', 'ja'];

export const i18nMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Get language from header, query parameter, or accept-language header
  const language = 
    req.headers['accept-language']?.split(',')[0]?.split('-')[0] ||
    req.query.lang as string ||
    req.body?.language ||
    'en';

  // Validate and set language
  const validatedLanguage = SUPPORTED_LANGUAGES.includes(language) ? language : 'en';
  
  // Attach to request for use in controllers
  req.language = validatedLanguage;
  
  // Set response header
  res.setHeader('Content-Language', validatedLanguage);
  
  next();
};

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      language?: string;
    }
  }
}
