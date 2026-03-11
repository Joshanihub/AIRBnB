#!/usr/bin/env node
/**
 * Complete Translation Script for BNB Platform
 * Automatically translates all missing translation keys using the Translate API
 * 
 * Usage: 
 *   node scripts/translate-all.js
 * 
 * Requires: TRANSLATE_API_KEY environment variable
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const API_BASE_URL = 'https://api.translateapi.ai/v1';
const API_KEY = process.env.TRANSLATE_API_KEY || process.env.TRANSLATE_API_KEY_LOCAL || '';

// Target languages (excluding English)
const TARGET_LANGUAGES = ['es', 'fr', 'zh', 'de', 'ja'];

const LANGUAGE_NAMES = {
  'es': 'Spanish',
  'fr': 'French',
  'zh': 'Chinese',
  'de': 'German',
  'ja': 'Japanese'
};

// Rate limiting
const BATCH_SIZE = 5;
const DELAY_MS = 500;

// Translation cache
const cache = new Map();

/**
 * Translate text using the API
 */
async function translateText(text, targetLang) {
  if (!text || text.trim() === '') return text;
  
  const cacheKey = `${targetLang}:${text}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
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

    const translated = response.data.translated_text || text;
    cache.set(cacheKey, translated);
    return translated;
  } catch (error) {
    console.error(`  ⚠ Translation error: ${error.message}`);
    return text;
  }
}

/**
 * Sleep function
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Flatten nested object
 */
function flattenObject(obj, prefix = '') {
  const result = {};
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
 * Unflatten to nested object
 */
function unflattenObject(flat) {
  const result = {};
  for (const key in flat) {
    const parts = key.split('.');
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!(parts[i] in current)) current[parts[i]] = {};
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = flat[key];
  }
  return result;
}

/**
 * Deep merge objects
 */
function deepMerge(target, source) {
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
 * Extract translation object from file content
 */
function extractTranslationObject(content, langCode) {
  // Match the const declaration with proper boundaries
  const regex = new RegExp(`const ${langCode} = ({[\\s\\S]*?});\\s*(?:const |export |$)`);
  const match = content.match(regex);
  if (!match) return null;
  
  try {
    // Use Function constructor for safer evaluation
    return new Function(`return ${match[1]}`)();
  } catch (e) {
    console.error(`Error parsing ${langCode}:`, e.message);
    return null;
  }
}

/**
 * Convert object to formatted TypeScript constant
 */
function objectToTS(obj, langCode, indent = '  ') {
  const json = JSON.stringify(obj, null, 2);
  const lines = json.split('\n');
  
  // Add proper indentation and quote handling
  return lines.map((line, i) => {
    if (i === 0) return line;
    return indent + line;
  }).join('\n');
}

/**
 * Process translations for a file
 */
async function processFile(filePath, englishTranslations, allTranslations) {
  console.log(`\n📄 Processing: ${path.basename(path.dirname(filePath))}/${path.basename(filePath)}`);
  
  let content = fs.readFileSync(filePath, 'utf-8');
  let modified = false;
  
  for (const targetLang of TARGET_LANGUAGES) {
    const existingTranslations = extractTranslationObject(content, targetLang) || {};
    const flatEnglish = flattenObject(englishTranslations);
    const flatExisting = flattenObject(existingTranslations);
    
    // Find missing keys
    const missingKeys = Object.keys(flatEnglish).filter(key => !(key in flatExisting));
    
    if (missingKeys.length === 0) {
      console.log(`  ✓ ${LANGUAGE_NAMES[targetLang]}: No missing translations`);
      continue;
    }
    
    console.log(`  🔄 ${LANGUAGE_NAMES[targetLang]}: Translating ${missingKeys.length} keys...`);
    
    const newTranslations = {};
    
    // Process in batches
    for (let i = 0; i < missingKeys.length; i += BATCH_SIZE) {
      const batch = missingKeys.slice(i, i + BATCH_SIZE);
      
      const results = await Promise.all(
        batch.map(async (key) => {
          const text = flatEnglish[key];
          const translated = await translateText(text, targetLang);
          return { key, translated };
        })
      );
      
      results.forEach(({ key, translated }) => {
        newTranslations[key] = translated;
      });
      
      // Progress indicator
      process.stdout.write(`    Progress: ${Math.min(i + BATCH_SIZE, missingKeys.length)}/${missingKeys.length}\r`);
      
      if (i + BATCH_SIZE < missingKeys.length) {
        await sleep(DELAY_MS);
      }
    }
    
    console.log('');
    
    // Merge and unflatten
    const merged = { ...flatExisting, ...newTranslations };
    const updatedTranslations = unflattenObject(merged);
    
    // Update file content
    const tsContent = objectToTS(updatedTranslations, targetLang);
    const langRegex = new RegExp(`const ${targetLang} = {[^}]*};`, 's');
    
    if (langRegex.test(content)) {
      content = content.replace(langRegex, `const ${targetLang} = ${tsContent};`);
    } else {
      // Add new language constant
      const insertPoint = content.indexOf('const translations: Record');
      if (insertPoint > -1) {
        content = content.slice(0, insertPoint) + 
          `const ${targetLang} = ${tsContent};\n\n` + 
          content.slice(insertPoint);
      }
    }
    
    modified = true;
    console.log(`    ✓ Updated ${LANGUAGE_NAMES[targetLang]}`);
  }
  
  if (modified) {
    // Backup original
    fs.writeFileSync(`${filePath}.backup`, fs.readFileSync(filePath));
    // Write updated content
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`  💾 Saved changes (backup created)`);
  }
  
  return modified;
}

/**
 * Main function
 */
async function main() {
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║       BNB Platform - Auto Translation Script             ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
  
  // Check API key
  if (!API_KEY) {
    console.error('❌ ERROR: TRANSLATE_API_KEY not found!');
    console.error('');
    console.error('Please set the environment variable:');
    console.error('  macOS/Linux: export TRANSLATE_API_KEY=your_key');
    console.error('  Windows:     set TRANSLATE_API_KEY=your_key');
    console.error('');
    console.error('Or add to your .env file:');
    console.error('  TRANSLATE_API_KEY=your_key');
    process.exit(1);
  }
  
  console.log('✓ API Key found');
  console.log('✓ Target languages: ' + TARGET_LANGUAGES.map(l => LANGUAGE_NAMES[l]).join(', '));
  console.log('');
  
  // Define file paths
  const projectRoot = path.join(__dirname, '..', '..');
  const webTranslationFile = path.join(projectRoot, 'src', 'hooks', 'useTranslation.tsx');
  const mobileTranslationFile = path.join(projectRoot, 'bnb-mobile', 'src', 'hooks', 'useTranslation.tsx');
  
  // Load English translations
  const webContent = fs.readFileSync(webTranslationFile, 'utf-8');
  const englishTranslations = extractTranslationObject(webContent, 'en');
  
  if (!englishTranslations) {
    console.error('❌ Could not parse English translations');
    process.exit(1);
  }
  
  const totalKeys = Object.keys(flattenObject(englishTranslations)).length;
  console.log(`✓ Loaded ${totalKeys} English translation keys`);
  
  // Process web translations
  console.log('\n' + '─'.repeat(50));
  console.log('WEB APP TRANSLATIONS');
  console.log('─'.repeat(50));
  await processFile(webTranslationFile, englishTranslations);
  
  // Process mobile translations
  console.log('\n' + '─'.repeat(50));
  console.log('MOBILE APP TRANSLATIONS');
  console.log('─'.repeat(50));
  await processFile(mobileTranslationFile, englishTranslations);
  
  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('✅ Translation Complete!');
  console.log('═'.repeat(60));
  console.log('');
  console.log('📋 Summary:');
  console.log(`   • Web app: ${webTranslationFile}`);
  console.log(`   • Mobile app: ${mobileTranslationFile}`);
  console.log(`   • Languages updated: ${TARGET_LANGUAGES.join(', ')}`);
  console.log('');
  console.log('🔍 Next steps:');
  console.log('   1. Review the updated translation files');
  console.log('   2. Test translations in the apps');
  console.log('   3. Commit changes to version control');
  console.log('');
}

// Run
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});