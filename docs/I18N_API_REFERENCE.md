# I18n API Reference

Complete API reference for the unified internationalization (i18n) service.

## Base URL

```
Production: https://api.yourdomain.com/api/v1/i18n
Development: http://localhost:5000/api/v1/i18n
```

---

## 🌐 Translation Endpoints

### Translate Text

**POST** `/translate`

Translates text from one language to another with automatic provider fallback.

**Request Body:**
```json
{
  "text": "Hello, world!",
  "targetLanguage": "es",
  "sourceLanguage": "en"  // Optional, defaults to "auto"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "translatedText": "¡Hola, mundo!",
    "sourceLanguage": "en",
    "targetLanguage": "es",
    "confidence": 0.95,
    "provider": "TranslateAPI.ai"
  }
}
```

---

### Batch Translation

**POST** `/translate/batch`

Translates multiple texts at once (max 10).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "requests": [
    { "text": "Hello", "targetLanguage": "es" },
    { "text": "Goodbye", "targetLanguage": "fr" }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "translatedText": "Hola",
      "sourceLanguage": "en",
      "targetLanguage": "es",
      "provider": "TranslateAPI.ai"
    },
    {
      "translatedText": "Au revoir",
      "sourceLanguage": "en",
      "targetLanguage": "fr",
      "provider": "TranslateAPI.ai"
    }
  ]
}
```

---

### Detect Language

**POST** `/detect-language`

Detects the language of a given text.

**Request Body:**
```json
{
  "text": "Bonjour, comment allez-vous?"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "language": "fr",
    "confidence": 0.98
  }
}
```

---

### Get Supported Languages

**GET** `/languages`

Returns list of supported languages.

**Response:**
```json
{
  "success": true,
  "data": [
    { "code": "en", "name": "English", "nativeName": "English" },
    { "code": "es", "name": "Spanish", "nativeName": "Español" },
    { "code": "fr", "name": "French", "nativeName": "Français" },
    // ... more languages
  ]
}
```

---

## 💱 Currency Endpoints

### Get Exchange Rates

**GET** `/currency/rates?base=USD`

Returns current exchange rates for a base currency.

**Query Parameters:**
- `base` (optional): Base currency code (default: USD)

**Response:**
```json
{
  "success": true,
  "data": {
    "base": "USD",
    "rates": {
      "EUR": 0.92,
      "GBP": 0.79,
      "JPY": 150.0,
      "KES": 130.0,
      // ... more rates
    },
    "timestamp": "2026-02-20T18:40:00.000Z"
  }
}
```

---

### Convert Currency

**POST** `/currency/convert`

Converts amount from one currency to another.

**Request Body:**
```json
{
  "amount": 100,
  "from": "USD",
  "to": "KES"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "from": "USD",
    "to": "KES",
    "amount": 100,
    "convertedAmount": 13000,
    "rate": 130.0,
    "provider": "ExchangeRate.host",
    "timestamp": "2026-02-20T18:40:00.000Z"
  }
}
```

---

### Get Supported Currencies

**GET** `/currency/list`

Returns list of supported currencies.

**Response:**
```json
{
  "success": true,
  "data": [
    { "code": "USD", "name": "US Dollar", "symbol": "$" },
    { "code": "EUR", "name": "Euro", "symbol": "€" },
    { "code": "KES", "name": "Kenyan Shilling", "symbol": "KSh" },
    // ... more currencies
  ]
}
```

---

### Format Currency

**POST** `/currency/format`

Formats an amount with the appropriate currency symbol.

**Request Body:**
```json
{
  "amount": 1234.56,
  "currency": "EUR",
  "locale": "de-DE"  // Optional
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "amount": 1234.56,
    "currency": "EUR",
    "formatted": "1.234,56 €"
  }
}
```

---

## 🏥 Health & Status Endpoints

### Provider Status

**GET** `/status`

Returns health status of all translation and currency providers.

**Response:**
```json
{
  "success": true,
  "data": {
    "translation": {
      "TranslateAPI.ai": true,
      "TranslatePlus": true,
      "LibreTranslate": false
    },
    "currency": {
      "ExchangeRate.host": true,
      "ExConvert": true,
      "ForexRateAPI": false,
      "UniRateAPI": true
    },
    "timestamp": "2026-02-20T18:40:00.000Z"
  }
}
```

---

### Health Check

**GET** `/health`

Simple health check endpoint.

**Response:**
```json
{
  "success": true,
  "service": "i18n",
  "status": "healthy",
  "features": {
    "translation": {
      "providers": ["TranslateAPI.ai", "TranslatePlus", "LibreTranslate"],
      "languages": 100,
      "caching": true
    },
    "currency": {
      "providers": ["ExchangeRate.host", "ExConvert", "ForexRateAPI", "UniRateAPI"],
      "currencies": 50,
      "crypto": true,
      "caching": true
    }
  },
  "timestamp": "2026-02-20T18:40:00.000Z"
}
```

---

## 🔄 Provider Fallback Chain

### Translation Providers

| Priority | Provider | Free Tier | Features |
|----------|----------|-----------|----------|
| 1 | TranslateAPI.ai | 8,000 chars/day | 100+ languages, fast |
| 2 | TranslatePlus | 10,000 chars/month | Production ready |
| 3 | LibreTranslate | Unlimited (self-hosted) | Privacy, offline |

### Currency Providers

| Priority | Provider | Free Tier | Features |
|----------|----------|-----------|----------|
| 1 | ExchangeRate.host | Unlimited | No API key needed! |
| 2 | ExConvert | Unlimited | Heavy traffic |
| 3 | ForexRateAPI | Free tier | E-commerce |
| 4 | UniRateAPI | 30 req/min | Crypto + Fiat |

---

## 🚦 Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| All `/i18n/*` | 200 requests | 15 minutes |
| `/translate/batch` | 10 translations | Per request |

---

## 💾 Caching

All responses are cached to minimize API calls:

| Data Type | Cache Duration |
|-----------|----------------|
| Translations | 24 hours |
| Exchange Rates | 30 minutes |
| Supported Languages | 7 days |

---

## 🔐 Authentication

Most endpoints are public with rate limiting. Batch operations require authentication:

```bash
# Include auth token for batch operations
curl -X POST https://api.yourdomain.com/api/v1/i18n/translate/batch \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"requests": [...]}'
```

---

## 🛠️ SDK Usage

### JavaScript/TypeScript

```typescript
// Translation
const translate = async (text: string, target: string) => {
  const response = await fetch('/api/v1/i18n/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, targetLanguage: target })
  });
  return response.json();
};

// Currency conversion
const convert = async (amount: number, from: string, to: string) => {
  const response = await fetch('/api/v1/i18n/currency/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, from, to })
  });
  return response.json();
};
```

### React Hook

```typescript
import { useTranslation } from '@/hooks/useTranslation';

function MyComponent() {
  const { t, formatPrice, lang, changeLanguage, currency } = useTranslation();
  
  return (
    <div>
      <h1>{t('home.hero')}</h1>
      <p>{formatPrice(100, 'USD')}</p>
      <button onClick={() => changeLanguage('es')}>
        Español
      </button>
    </div>
  );
}
```

---

## ❌ Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common Error Codes

| Status | Error | Solution |
|--------|-------|----------|
| 400 | Missing parameters | Include required fields |
| 429 | Rate limit exceeded | Wait and retry |
| 500 | All providers failed | Check provider status |
| 503 | Service unavailable | Contact support |

---

## 📊 Monitoring

Check provider health before critical operations:

```typescript
const checkHealth = async () => {
  const response = await fetch('/api/v1/i18n/status');
  const { data } = await response.json();
  
  // Check if primary providers are available
  if (!data.translation['TranslateAPI.ai']) {
    console.warn('Primary translation provider down!');
  }
  
  return data;
};
```

---

## 🔗 Related Documentation

- [Auto-Translation Guide](./AUTO_TRANSLATION_GUIDE.md)
- [Translation Examples](./TRANSLATION_EXAMPLES.md)
- [I18n Implementation](../I18N_IMPLEMENTATION.md)