#!/usr/bin/env node
/**
 * Automatic Translation Script
 * Uses the Translate API to translate all missing translation strings
 * 
 * Usage: 
 *   TRANSLATE_API_KEY=your_key npx ts-node scripts/auto-translate.ts
 * 
 * Or set TRANSLATE_API_KEY in your .env file
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

// Translation API configuration
const API_BASE_URL = 'https://api.translateapi.ai/v1';
const API_KEY = process.env.TRANSLATE_API_KEY || '';

// Supported languages (excluding English which is the source)
const TARGET_LANGUAGES = ['es', 'fr', 'zh', 'de', 'ja'];

// Language names for display
const LANGUAGE_NAMES: Record<string, string> = {
  'es': 'Spanish',
  'fr': 'French',
  'zh': 'Chinese',
  'de': 'German',
  'ja': 'Japanese'
};

// Rate limiting
const BATCH_SIZE = 5;
const DELAY_BETWEEN_BATCHES = 1000; // 1 second

// Cache for translations
const translationCache = new Map<string, string>();

interface TranslationResult {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

/**
 * Translate text using the API
 */
async function translateText(text: string, targetLang: string): Promise<string> {
  if (!text || text.trim() === '') return text;
  
  // Check cache first
  const cacheKey = `${targetLang}:${text}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/translate`, {
      text: text,
      target_language: targetLang,
      source_language: 'en'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      timeout: 15000
    });

    const translatedText = response.data.translated_text || text;
    
    // Cache the result
    translationCache.set(cacheKey, translatedText);
    
    return translatedText;
  } catch (error: any) {
    console.error(`Translation error for "${text}" -> ${targetLang}:`, error.message);
    return text; // Return original text on failure
  }
}

/**
 * Sleep for a given number of milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Flatten nested object to dot-notation keys
 */
function flattenObject(obj: any, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  
  for (const key in obj) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    
    if (typeof obj[key] === 'string') {
      result[newKey] = obj[key];
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      Object.assign(result, flattenObject(obj[key], newKey));
    }
  }
  
  return result;
}

/**
 * Unflatten dot-notation keys back to nested object
 */
function unflattenObject(flat: Record<string, string>): any {
  const result: any = {};
  
  for (const key in flat) {
    const parts = key.split('.');
    let current = result;
    
    for (let i = 0; i < parts.length - 1; i++) {
      if (!(parts[i] in current)) {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    
    current[parts[parts.length - 1]] = flat[key];
  }
  
  return result;
}

/**
 * Get all translation keys from English translations
 */
function extractEnglishKeys(englishTranslations: any): string[] {
  const flat = flattenObject(englishTranslations);
  return Object.keys(flat);
}

/**
 * Check which keys are missing in a language
 */
function getMissingKeys(englishTranslations: any, targetTranslations: any): string[] {
  const englishKeys = extractEnglishKeys(englishTranslations);
  const targetKeys = extractEnglishKeys(targetTranslations);
  
  return englishKeys.filter(key => !targetKeys.includes(key));
}

/**
 * Translate missing keys for a language
 */
async function translateMissingKeys(
  englishTranslations: any,
  targetTranslations: any,
  targetLang: string
): Promise<Record<string, string>> {
  const flatEnglish = flattenObject(englishTranslations);
  const flatTarget = flattenObject(targetTranslations);
  
  const missingKeys = Object.keys(flatEnglish).filter(key => !(key in flatTarget));
  
  console.log(`  Found ${missingKeys.length} missing keys for ${LANGUAGE_NAMES[targetLang]}`);
  
  const newTranslations: Record<string, string> = {};
  
  // Process in batches
  for (let i = 0; i < missingKeys.length; i += BATCH_SIZE) {
    const batch = missingKeys.slice(i, i + BATCH_SIZE);
    
    console.log(`  Translating batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(missingKeys.length / BATCH_SIZE)}...`);
    
    const translations = await Promise.all(
      batch.map(async (key) => {
        const englishText = flatEnglish[key];
        const translated = await translateText(englishText, targetLang);
        return { key, translated };
      })
    );
    
    translations.forEach(({ key, translated }) => {
      newTranslations[key] = translated;
      console.log(`    ✓ ${key}: "${translated}"`);
    });
    
    // Rate limiting
    if (i + BATCH_SIZE < missingKeys.length) {
      await sleep(DELAY_BETWEEN_BATCHES);
    }
  }
  
  return newTranslations;
}

/**
 * Deep merge objects
 */
function deepMerge(target: any, source: any): any {
  const result = { ...target };
  
  for (const key in source) {
    if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  
  return result;
}

/**
 * Generate TypeScript translation file content
 */
function generateTranslationFileContent(langCode: string, translations: any): string {
  return `// Auto-generated translations for ${LANGUAGE_NAMES[langCode]}
// Generated on: ${new Date().toISOString()}

export const ${langCode} = ${JSON.stringify(translations, null, 2)};

export default ${langCode};
`;
}

/**
 * Main translation function
 */
async function main() {
  console.log('='.repeat(60));
  console.log('  Automatic Translation Script');
  console.log('='.repeat(60));
  
  if (!API_KEY) {
    console.error('❌ ERROR: TRANSLATE_API_KEY environment variable is not set!');
    console.error('Please set it using: TRANSLATE_API_KEY=your_key npx ts-node scripts/auto-translate.ts');
    process.exit(1);
  }
  
  console.log('✓ API Key found');
  console.log('');
  
  // Load English translations (source)
  const webEnglishPath = path.join(__dirname, '../../src/hooks/useTranslation.tsx');
  const mobileEnglishPath = path.join(__dirname, '../../bnb-mobile/src/hooks/useTranslation.tsx');
  
  // Parse English translations from web
  const webContent = fs.readFileSync(webEnglishPath, 'utf-8');
  const webEnglishMatch = webContent.match(/const en = ({[\s\S]*?});/);
  if (!webEnglishMatch) {
    console.error('❌ Could not parse English translations from web file');
    process.exit(1);
  }
  const webEnglish = eval(`(${webEnglishMatch[1]})`);
  
  // Parse English translations from mobile
  const mobileContent = fs.readFileSync(mobileEnglishPath, 'utf-8');
  const mobileEnglishMatch = mobileContent.match(/const en = ({[\s\S]*?});/);
  if (!mobileEnglishMatch) {
    console.error('❌ Could not parse English translations from mobile file');
    process.exit(1);
  }
  const mobileEnglish = eval(`(${mobileEnglishMatch[1]})`);
  
  // Merge English translations (web has more complete translations)
  const mergedEnglish = deepMerge(mobileEnglish, webEnglish);
  
  console.log(`✓ Loaded ${Object.keys(flattenObject(mergedEnglish)).length} English translation keys`);
  console.log('');
  
  // Process each target language
  for (const targetLang of TARGET_LANGUAGES) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`  Processing ${LANGUAGE_NAMES[targetLang]} (${targetLang})`);
    console.log('='.repeat(60));
    
    // Parse existing translations from web
    const webLangRegex = new RegExp(`const ${targetLang} = ({[\\s\\S]*?});`, 'g');
    const webLangMatch = webContent.match(webLangRegex);
    let webTarget: any = {};
    if (webLangMatch) {
      const match = webContent.match(new RegExp(`const ${targetLang} = ({[\\s\\S]*?});`));
      if (match) {
        try {
          webTarget = eval(`(${match[1]})`);
        } catch (e) {
          console.log('  Could not parse existing web translations, starting fresh');
        }
      }
    }
    
    // Parse existing translations from mobile
    const mobileLangRegex = new RegExp(`const ${targetLang} = ({[\\s\\S]*?});`, 'g');
    const mobileLangMatch = mobileContent.match(mobileLangRegex);
    let mobileTarget: any = {};
    if (mobileLangMatch) {
      const match = mobileContent.match(new RegExp(`const ${targetLang} = ({[\\s\\S]*?});`));
      if (match) {
        try {
          mobileTarget = eval(`(${match[1]})`);
        } catch (e) {
          console.log('  Could not parse existing mobile translations, starting fresh');
        }
      }
    }
    
    // Merge existing translations
    const mergedTarget = deepMerge(webTarget, mobileTarget);
    
    // Translate missing keys
    const newTranslations = await translateMissingKeys(mergedEnglish, mergedTarget, targetLang);
    
    if (Object.keys(newTranslations).length === 0) {
      console.log(`  ✓ No missing translations for ${LANGUAGE_NAMES[targetLang]}`);
      continue;
    }
    
    // Merge new translations with existing
    const flatTarget = flattenObject(mergedTarget);
    const flatUpdated = { ...flatTarget, ...newTranslations };
    const updatedTranslations = unflattenObject(flatUpdated);
    
    console.log(`\n  ✓ Translated ${Object.keys(newTranslations).length} new keys for ${LANGUAGE_NAMES[targetLang]}`);
    
    // Generate output files
    const outputDir = path.join(__dirname, 'translations-output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const outputFile = path.join(outputDir, `${targetLang}.json`);
    fs.writeFileSync(outputFile, JSON.stringify(updatedTranslations, null, 2));
    console.log(`  ✓ Saved to: ${outputFile}`);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('  Translation Complete!');
  console.log('='.repeat(60));
  console.log('\nNext steps:');
  console.log('1. Review the generated translation files in bnb-backend/scripts/translations-output/');
  console.log('2. Update src/hooks/useTranslation.tsx with the new translations');
  console.log('3. Update bnb-mobile/src/hooks/useTranslation.tsx with the new translations');
  console.log('4. Test the translations in both web and mobile apps');
}

// Run the script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});