# Auto-Translation Implementation Guide

This guide explains how to use the automatic translation system for the BNB platform (both web and mobile apps).

---

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Client    │────▶│  API Gateway │────▶│  Translation    │
│  (Web/App)  │     │   (/i18n)    │     │  Service        │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                  │
                    ┌─────────────────────────────┼─────────────────────────────┐
                    │                             │                             │
                    ▼                             ▼                             ▼
           ┌────────────────┐           ┌────────────────┐           ┌────────────────┐
           │ TranslateAPI   │           │ TranslatePlus  │           │ LibreTranslate │
           │ (Primary)      │           │ (Fallback)     │           │ (Offline)      │
           │ 8K chars/day   │           │ 10K chars/mo   │           │ Unlimited      │
           └────────────────┘           └────────────────┘           └────────────────┘
```

---

## 🌐 Supported Languages

The platform supports 6 languages:

| Code | Language   | Native Name  |
|------|------------|--------------|
| en   | English    | English      |
| es   | Spanish    | Español      |
| fr   | French     | Français     |
| zh   | Chinese    | 中文          |
| de   | German     | Deutsch      |
| ja   | Japanese   | 日本語        |

## 🔑 Translation API Key

The translation service uses the **Translate API** (https://api.translateapi.ai). 

### Getting Your API Key

1. Visit https://api.translateapi.ai
2. Sign up for an account
3. Get your API key from the dashboard
4. The free tier includes 8,000 characters/day (~800 requests)

### Setting Up the API Key

**Option 1: Environment Variable (Recommended)**
```bash
# macOS/Linux
export TRANSLATE_API_KEY=your_api_key_here

# Windows CMD
set TRANSLATE_API_KEY=your_api_key_here

# Windows PowerShell
$env:TRANSLATE_API_KEY="your_api_key_here"
```

**Option 2: .env File**

Add to `bnb-backend/.env`:
```env
TRANSLATE_API_KEY=your_api_key_here
```

## 🚀 Running the Translation Script

### Quick Start

```bash
# Run from project root
npm run translate

# Or directly
node bnb-backend/scripts/translate-all.js
```

### What the Script Does

1. **Loads English translations** from both web and mobile apps
2. **Identifies missing translations** for each target language
3. **Calls the Translation API** to translate missing strings
4. **Updates translation files** in both:
   - `src/hooks/useTranslation.tsx` (Web)
   - `bnb-mobile/src/hooks/useTranslation.tsx` (Mobile)
5. **Creates backups** before making changes

### Script Output

The script will show:
- Number of English translation keys found
- Missing translations per language
- Real-time translation progress
- Summary of changes made

## 📁 Translation File Structure

Translation files are located at:

```
src/hooks/useTranslation.tsx          # Web app translations
bnb-mobile/src/hooks/useTranslation.tsx # Mobile app translations
```

### Translation Object Structure

```typescript
const en = {
  common: {
    stays: "Stays",
    explore: "Explore",
    bookings: "Bookings",
    // ...
  },
  home: {
    hero: "Find stays that fit your plans — fast.",
    // ...
  },
  // ... more sections
};
```

## 🔧 Adding New Translations

### Step 1: Add English Text

First, add your new text to the English translations:

```typescript
const en = {
  // ... existing translations
  newSection: {
    title: "New Feature",
    description: "This is a new feature description"
  }
};
```

### Step 2: Run Translation Script

```bash
npm run translate
```

The script will automatically translate the new keys to all supported languages.

### Step 3: Review and Commit

1. Review the generated translations in the updated files
2. Test in both web and mobile apps
3. Commit the changes

## 📋 Translation Sections

The translations are organized into these main sections:

| Section | Description |
|---------|-------------|
| `common` | Shared UI elements (buttons, labels, etc.) |
| `home` | Home page content |
| `footer` | Footer links and text |
| `prompt` | Language detection prompts |
| `addons` | Add-on features |
| `alerts` | Alert and notification messages |
| `onboarding` | User onboarding screens |
| `landing` | Landing page content |
| `location` | Location-related text |
| `categories` | Property/experience categories |
| `pricing` | Pricing plans and features |
| `marketplace` | Marketplace pages |
| `admin` | Admin dashboard |
| `host` | Host-specific features |
| `explore` | Explore/search pages |
| `errors` | Error messages |
| `success` | Success messages |
| `validation` | Form validation messages |
| `checkout` | Checkout process |
| `reviews` | Review system |
| `notifications` | Notification content |
| `search` | Search functionality |
| `chat` | Messaging system |
| `accessibility` | Accessibility features |
| `support` | Help and support |
| `login` | Login screens |
| `register` | Registration screens |
| `profile` | User profile |
| `bookings` | Booking management |

## 🔄 Translation Workflow

```
┌─────────────────────┐
│  Add English Text   │
│  to translations    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Run Translation    │
│  Script             │
│  npm run translate  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  API Translates     │
│  Missing Keys       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Review Generated   │
│  Translations       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Test in Apps       │
│  (Web + Mobile)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Commit Changes     │
└─────────────────────┘
```

## 💡 Best Practices

### 1. Use Descriptive Keys
```typescript
// Good
booking.confirmation.success: "Booking confirmed!"

// Avoid
message1: "Booking confirmed!"
```

### 2. Group Related Translations
```typescript
const en = {
  booking: {
    title: "Book Your Stay",
    confirm: "Confirm Booking",
    cancel: "Cancel Booking"
  }
};
```

### 3. Use Placeholders for Dynamic Content
```typescript
// Translation
welcome_message: "Welcome back, {name}!"

// Usage
t('welcome_message', { name: 'John' })
// Output: "Welcome back, John!"
```

### 4. Keep Translations Consistent
- Use the same terminology across sections
- Maintain consistent tone and style
- Consider cultural differences

## 🛠️ Troubleshooting

### API Key Not Found
```
❌ ERROR: TRANSLATE_API_KEY not found!
```
**Solution:** Set the environment variable or add to .env file

### Rate Limit Exceeded
```
⚠ Translation error: Rate limit exceeded
```
**Solution:** Wait a few minutes and try again. The free tier has daily limits.

### Parsing Errors
```
Error parsing es: Unexpected token
```
**Solution:** Check the translation file for syntax errors (missing commas, brackets, etc.)

## 📊 Translation Statistics

To check how many translations exist per language:

```bash
# Count translation keys in web app
grep -o '"[^"]*":' src/hooks/useTranslation.tsx | wc -l

# Count translation keys in mobile app
grep -o '"[^"]*":' bnb-mobile/src/hooks/useTranslation.tsx | wc -l
```

## 🔐 Security Notes

- Never commit your API key to version control
- Use environment variables in production
- Rotate API keys periodically
- Monitor API usage in your dashboard

## 📚 Related Documentation

- [Translation Examples](./TRANSLATION_EXAMPLES.md)
- [I18n Implementation](../I18N_IMPLEMENTATION.md)
- [Mobile App Setup](../MOBILE_FIXES_SUMMARY.md)

---

## Quick Reference Commands

```bash
# Run auto-translation
npm run translate

# Check translation status
npm run translate:check

# Manual translation (direct script)
node bnb-backend/scripts/translate-all.js

# With specific API key
TRANSLATE_API_KEY=your_key node bnb-backend/scripts/translate-all.js