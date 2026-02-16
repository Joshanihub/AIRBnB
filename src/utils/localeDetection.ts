// Browser locale detection utilities
export type LanguageCode = 'en' | 'es' | 'fr' | 'zh' | 'de' | 'ja';
export type CurrencyCode = 'USD' | 'EUR' | 'KES' | 'JPY' | 'GBP' | 'CNY' | 'AUD' | 'BRL' | 'BGN' | 'CAD' | 'CLP' | 'COP' | 'CRC' | 'CZK' | 'DKK' | 'EGP' | 'AED' | 'GHS' | 'HKD' | 'HUF' | 'INR' | 'IDR' | 'ILS' | 'KZT' | 'MYR' | 'MXN' | 'MAD' | 'TWD' | 'NZD' | 'NOK' | 'PEN' | 'PHP' | 'PLN' | 'QAR' | 'RON' | 'SAR' | 'SGD' | 'ZAR' | 'KRW' | 'SEK' | 'CHF' | 'THB' | 'TRY' | 'UGX' | 'UAH' | 'UYU' | 'VND';

interface LocaleDetectionResult {
  language: LanguageCode;
  currency: CurrencyCode;
  confidence: number;
  source: 'navigator' | 'timezone' | 'locale' | 'default';
}

// Language to currency mapping
const languageCurrencyMap: Record<LanguageCode, CurrencyCode> = {
  'en': 'USD',
  'es': 'EUR',
  'fr': 'EUR',
  'zh': 'CNY',
  'de': 'EUR',
  'ja': 'JPY'
};

// Timezone to language/currency mapping
const timezoneMappings: Record<string, { language: LanguageCode; currency: CurrencyCode; confidence: number }> = {
  // North America
  'America/New_York': { language: 'en', currency: 'USD', confidence: 0.9 },
  'America/Los_Angeles': { language: 'en', currency: 'USD', confidence: 0.9 },
  'America/Chicago': { language: 'en', currency: 'USD', confidence: 0.9 },
  'America/Denver': { language: 'en', currency: 'USD', confidence: 0.9 },
  'America/Toronto': { language: 'en', currency: 'CAD', confidence: 0.8 },
  'America/Vancouver': { language: 'en', currency: 'CAD', confidence: 0.8 },
  'America/Mexico_City': { language: 'es', currency: 'MXN', confidence: 0.9 },
  'America/Argentina/Buenos_Aires': { language: 'es', currency: 'ARS', confidence: 0.9 },
  
  // Europe
  'Europe/London': { language: 'en', currency: 'GBP', confidence: 0.9 },
  'Europe/Paris': { language: 'fr', currency: 'EUR', confidence: 0.9 },
  'Europe/Berlin': { language: 'de', currency: 'EUR', confidence: 0.9 },
  'Europe/Madrid': { language: 'es', currency: 'EUR', confidence: 0.9 },
  'Europe/Rome': { language: 'it', currency: 'EUR', confidence: 0.8 },
  'Europe/Amsterdam': { language: 'nl', currency: 'EUR', confidence: 0.8 },
  'Europe/Brussels': { language: 'fr', currency: 'EUR', confidence: 0.8 },
  'Europe/Vienna': { language: 'de', currency: 'EUR', confidence: 0.8 },
  'Europe/Stockholm': { language: 'sv', currency: 'SEK', confidence: 0.8 },
  'Europe/Oslo': { language: 'no', currency: 'NOK', confidence: 0.8 },
  'Europe/Copenhagen': { language: 'da', currency: 'DKK', confidence: 0.8 },
  'Europe/Warsaw': { language: 'pl', currency: 'PLN', confidence: 0.8 },
  'Europe/Prague': { language: 'cs', currency: 'CZK', confidence: 0.8 },
  'Europe/Budapest': { language: 'hu', currency: 'HUF', confidence: 0.8 },
  'Europe/Bucharest': { language: 'ro', currency: 'RON', confidence: 0.8 },
  'Europe/Sofia': { language: 'bg', currency: 'BGN', confidence: 0.8 },
  'Europe/Athens': { language: 'el', currency: 'EUR', confidence: 0.8 },
  'Europe/Istanbul': { language: 'tr', currency: 'TRY', confidence: 0.8 },
  'Europe/Moscow': { language: 'ru', currency: 'RUB', confidence: 0.8 },
  'Europe/Kiev': { language: 'uk', currency: 'UAH', confidence: 0.8 },
  
  // Asia Pacific
  'Asia/Tokyo': { language: 'ja', currency: 'JPY', confidence: 0.9 },
  'Asia/Shanghai': { language: 'zh', currency: 'CNY', confidence: 0.9 },
  'Asia/Beijing': { language: 'zh', currency: 'CNY', confidence: 0.9 },
  'Asia/Hong_Kong': { language: 'zh', currency: 'HKD', confidence: 0.9 },
  'Asia/Singapore': { language: 'en', currency: 'SGD', confidence: 0.8 },
  'Asia/Seoul': { language: 'ko', currency: 'KRW', confidence: 0.8 },
  'Asia/Bangkok': { language: 'th', currency: 'THB', confidence: 0.8 },
  'Asia/Jakarta': { language: 'id', currency: 'IDR', confidence: 0.8 },
  'Asia/Manila': { language: 'en', currency: 'PHP', confidence: 0.8 },
  'Asia/Kuala_Lumpur': { language: 'en', currency: 'MYR', confidence: 0.8 },
  'Asia/Taipei': { language: 'zh', currency: 'TWD', confidence: 0.8 },
  'Asia/Ho_Chi_Minh': { language: 'vi', currency: 'VND', confidence: 0.8 },
  'Australia/Sydney': { language: 'en', currency: 'AUD', confidence: 0.9 },
  'Australia/Melbourne': { language: 'en', currency: 'AUD', confidence: 0.9 },
  'Pacific/Auckland': { language: 'en', currency: 'NZD', confidence: 0.9 },
  
  // Middle East & Africa
  'Asia/Dubai': { language: 'en', currency: 'AED', confidence: 0.9 },
  'Asia/Riyadh': { language: 'ar', currency: 'SAR', confidence: 0.9 },
  'Asia/Qatar': { language: 'ar', currency: 'QAR', confidence: 0.9 },
  'Africa/Cairo': { language: 'ar', currency: 'EGP', confidence: 0.9 },
  'Africa/Nairobi': { language: 'en', currency: 'KES', confidence: 0.9 },
  'Africa/Johannesburg': { language: 'en', currency: 'ZAR', confidence: 0.9 },
  'Africa/Casablanca': { language: 'ar', currency: 'MAD', confidence: 0.8 },
  'Africa/Lagos': { language: 'en', currency: 'NGN', confidence: 0.8 },
  'Africa/Accra': { language: 'en', currency: 'GHS', confidence: 0.8 },
  'Africa/Kampala': { language: 'en', currency: 'UGX', confidence: 0.8 },
  
  // South America
  'America/Sao_Paulo': { language: 'pt', currency: 'BRL', confidence: 0.9 },
  'America/Santiago': { language: 'es', currency: 'CLP', confidence: 0.8 },
  'America/Bogota': { language: 'es', currency: 'COP', confidence: 0.8 },
  'America/Lima': { language: 'es', currency: 'PEN', confidence: 0.8 },
  'America/Montevideo': { language: 'es', currency: 'UYU', confidence: 0.8 },
  'America/Costa_Rica': { language: 'es', currency: 'CRC', confidence: 0.8 },
};

// Fallback currency mapping for unsupported languages
const fallbackCurrencyMap: Record<string, CurrencyCode> = {
  'pt': 'BRL',
  'it': 'EUR',
  'nl': 'EUR',
  'sv': 'SEK',
  'no': 'NOK',
  'da': 'DKK',
  'pl': 'PLN',
  'cs': 'CZK',
  'hu': 'HUF',
  'ro': 'RON',
  'bg': 'BGN',
  'el': 'EUR',
  'tr': 'TRY',
  'ru': 'RUB',
  'uk': 'UAH',
  'ko': 'KRW',
  'th': 'THB',
  'id': 'IDR',
  'vi': 'VND',
  'ar': 'SAR'
};

export function detectBrowserLocale(): LocaleDetectionResult {
  if (typeof window === 'undefined') {
    return {
      language: 'en',
      currency: 'USD',
      confidence: 0,
      source: 'default'
    };
  }

  const results: LocaleDetectionResult[] = [];

  // 1. Check navigator.language (highest confidence for language)
  const navigatorLang = navigator.language || (navigator as any).userLanguage;
  if (navigatorLang) {
    const langCode = navigatorLang.split('-')[0].toLowerCase();
    const supportedLang = Object.keys(languageCurrencyMap).find(lang => lang === langCode) as LanguageCode;
    
    if (supportedLang) {
      results.push({
        language: supportedLang,
        currency: languageCurrencyMap[supportedLang],
        confidence: 0.9,
        source: 'navigator'
      });
    } else if (fallbackCurrencyMap[langCode]) {
      results.push({
        language: 'en', // Fallback to English for unsupported languages
        currency: fallbackCurrencyMap[langCode],
        confidence: 0.7,
        source: 'navigator'
      });
    }
  }

  // 2. Check timezone (high confidence for currency)
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const timezoneMapping = timezoneMappings[timezone];
    
    if (timezoneMapping) {
      // Only add if we don't already have a high confidence result
      const existingHighConfidence = results.find(r => r.confidence >= 0.8);
      if (!existingHighConfidence) {
        results.push({
          language: timezoneMapping.language,
          currency: timezoneMapping.currency,
          confidence: timezoneMapping.confidence,
          source: 'timezone'
        });
      }
    }
  } catch (error) {
    console.warn('Failed to detect timezone:', error);
  }

  // 3. Check locale string patterns
  try {
    const locale = navigator.language || (navigator as any).userLanguage || 'en-US';
    const localeParts = locale.split('-');
    
    if (localeParts.length >= 2) {
      const countryCode = localeParts[1].toUpperCase();
      
      // Country-based currency detection
      const countryCurrencyMap: Record<string, CurrencyCode> = {
        'US': 'USD',
        'CA': 'CAD',
        'MX': 'MXN',
        'GB': 'GBP',
        'DE': 'EUR',
        'FR': 'EUR',
        'ES': 'EUR',
        'IT': 'EUR',
        'NL': 'EUR',
        'BE': 'EUR',
        'AT': 'EUR',
        'SE': 'SEK',
        'NO': 'NOK',
        'DK': 'DKK',
        'PL': 'PLN',
        'CZ': 'CZK',
        'HU': 'HUF',
        'RO': 'RON',
        'BG': 'BGN',
        'GR': 'EUR',
        'TR': 'TRY',
        'RU': 'RUB',
        'UA': 'UAH',
        'JP': 'JPY',
        'CN': 'CNY',
        'HK': 'HKD',
        'SG': 'SGD',
        'KR': 'KRW',
        'TH': 'THB',
        'ID': 'IDR',
        'PH': 'PHP',
        'MY': 'MYR',
        'TW': 'TWD',
        'VN': 'VND',
        'AU': 'AUD',
        'NZ': 'NZD',
        'AE': 'AED',
        'SA': 'SAR',
        'QA': 'QAR',
        'EG': 'EGP',
        'KE': 'KES',
        'ZA': 'ZAR',
        'MA': 'MAD',
        'GH': 'GHS',
        'UG': 'UGX',
                        'BR': 'BRL',
        'CL': 'CLP',
        'CO': 'COP',
                        'PE': 'PEN',
        'UY': 'UYU',
        'CR': 'CRC'
      };
      
      if (countryCurrencyMap[countryCode]) {
        results.push({
          language: 'en',
          currency: countryCurrencyMap[countryCode],
          confidence: 0.6,
          source: 'locale'
        });
      }
    }
  } catch (error) {
    console.warn('Failed to detect locale:', error);
  }

  // Return the result with highest confidence
  if (results.length > 0) {
    return results.sort((a, b) => b.confidence - a.confidence)[0];
  }

  // Default fallback
  return {
    language: 'en',
    currency: 'USD',
    confidence: 0,
    source: 'default'
  };
}

export function getLanguageFromLocale(locale: string): LanguageCode {
  const langCode = locale.split('-')[0].toLowerCase();
  const supportedLang = Object.keys(languageCurrencyMap).find(lang => lang === langCode) as LanguageCode;
  return supportedLang || 'en';
}

export function getCurrencyFromLocale(locale: string): CurrencyCode {
  const detection = detectBrowserLocale();
  return detection.currency;
}

export function shouldShowLanguagePrompt(detectedLocale: LocaleDetectionResult, currentLanguage: LanguageCode): boolean {
  return (
    detectedLocale.confidence > 0.7 &&
    detectedLocale.language !== currentLanguage &&
    detectedLocale.source !== 'default'
  );
}

export function formatCurrencyForLocale(amount: number, currency: CurrencyCode, locale: string = 'en-US'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    // Fallback to simple formatting
    const currencySymbols: Record<CurrencyCode, string> = {
      'USD': '$', 'EUR': '€', 'KES': 'KSh', 'JPY': '¥', 'GBP': '£', 'CNY': '¥',
      'AUD': '$', 'BRL': 'R$', 'BGN': 'лв.', 'CAD': '$', 'CLP': '$', 'COP': '$', 'CRC': '₡', 'CZK': 'Kč', 'DKK': 'kr', 'EGP': 'ج.م', 'AED': 'د.إ', 'GHS': 'GH₵', 'HKD': '$', 'HUF': 'Ft', 'INR': '₹', 'IDR': 'Rp', 'ILS': '₪', 'KZT': '₸', 'MYR': 'RM', 'MXN': '$', 'MAD': 'DH', 'TWD': '$', 'NZD': '$', 'NOK': 'kr', 'PEN': 'S/', 'PHP': '₱', 'PLN': 'zł', 'QAR': 'ر.ق', 'RON': 'lei', 'SAR': 'SR', 'SGD': '$', 'ZAR': 'R', 'KRW': '₩', 'SEK': 'kr', 'CHF': 'CHF', 'THB': '฿', 'TRY': '₺', 'UGX': 'USh', 'UAH': '₴', 'UYU': '$U', 'VND': '₫'
    };
    
    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }
}
