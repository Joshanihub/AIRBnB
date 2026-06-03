#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

const envFiles = [
  { label: 'frontend', file: '.env.local' },
  { label: 'backend local', file: path.join('bnb-backend', '.env.local') },
  { label: 'backend', file: path.join('bnb-backend', '.env') },
];

const requiredFrontend = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_GOOGLE_CLIENT_ID',
  'NEXT_PUBLIC_API_URL',
];

const requiredBackend = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
];

const aliases = {
  SUPABASE_URL: ['NEXT_PUBLIC_SUPABASE_URL'],
};

const parseEnvFile = (file) => {
  const fullPath = path.join(rootDir, file);
  if (!fs.existsSync(fullPath)) return null;

  const entries = new Map();
  const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    entries.set(match[1], value);
  }

  return entries;
};

const isPlaceholder = (value) => {
  if (!value) return true;
  const lower = value.toLowerCase();
  return [
    'your-',
    '<project-ref>',
    'example',
    'replace-me',
    'required_at_build_time',
  ].some((marker) => lower.includes(marker));
};

const redact = (value) => {
  if (!value) return '(missing)';
  if (isPlaceholder(value)) return '(placeholder)';
  if (value.startsWith('http')) {
    try {
      const url = new URL(value);
      return `${url.origin}${url.pathname === '/' ? '' : url.pathname}`;
    } catch {
      return '(set)';
    }
  }
  if (value.length <= 12) return '(set)';
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
};

const collectEnv = () => {
  const loaded = [];
  const merged = new Map();

  for (const envFile of envFiles) {
    const parsed = parseEnvFile(envFile.file);
    if (!parsed) continue;
    loaded.push(envFile.file);
    for (const [key, value] of parsed.entries()) {
      if (!merged.has(key)) merged.set(key, value);
    }
  }

  return { loaded, merged };
};

const checkKeys = (env, keys) =>
  keys.map((key) => {
    const value = env.get(key);
    const aliasValue = aliases[key]?.map((alias) => env.get(alias)).find(Boolean);
    return {
      key,
      value: value || aliasValue,
      ok: Boolean((value || aliasValue) && !isPlaceholder(value || aliasValue)),
    };
  });

const findRelatedKeys = (env, missingKey) => {
  const tokens = missingKey.toLowerCase().split('_').filter((token) => token.length > 2);
  return [...env.keys()]
    .filter((key) => {
      const lower = key.toLowerCase();
      return tokens.some((token) => lower.includes(token)) || lower.includes('supabase');
    })
    .filter((key) => key !== missingKey)
    .sort();
};

const printSection = (title, checks) => {
  console.log(`\n${title}`);
  for (const check of checks) {
    const icon = check.ok ? 'OK ' : 'ERR';
    console.log(`  ${icon} ${check.key}: ${redact(check.value)}`);
  }
};

const deriveProjectRef = (supabaseUrl) => {
  if (!supabaseUrl || isPlaceholder(supabaseUrl)) return null;
  try {
    const host = new URL(supabaseUrl).hostname;
    const [projectRef] = host.split('.');
    return projectRef || null;
  } catch {
    return null;
  }
};

const { loaded, merged } = collectEnv();
const frontendChecks = checkKeys(merged, requiredFrontend);
const backendChecks = checkKeys(merged, requiredBackend);
const allChecks = [...frontendChecks, ...backendChecks];
const publicServiceRoleKeys = [...merged.keys()].filter((key) => {
  const upper = key.toUpperCase();
  return (
    (upper.startsWith('NEXT_PUBLIC_') || upper.startsWith('EXPO_PUBLIC_')) &&
    upper.includes('SERVICE_ROLE')
  );
});
const failed = allChecks.filter((check) => !check.ok);
const supabaseUrl = merged.get('NEXT_PUBLIC_SUPABASE_URL') || merged.get('SUPABASE_URL');
const projectRef = deriveProjectRef(supabaseUrl);

console.log('Supabase web auth readiness check');
console.log('Loaded env files:', loaded.length ? loaded.join(', ') : '(none found)');
printSection('Frontend env', frontendChecks);
printSection('Backend env', backendChecks);

if (publicServiceRoleKeys.length) {
  console.log('\nSecurity warning');
  console.log('  ERR Service-role keys must not use NEXT_PUBLIC_* or EXPO_PUBLIC_* names.');
  console.log(`  Move these to backend-only SUPABASE_SERVICE_ROLE_KEY: ${publicServiceRoleKeys.join(', ')}`);
}

console.log('\nDashboard configuration to confirm');
console.log('  1. Supabase > Authentication > Providers > Google is enabled.');
console.log('  2. Supabase Google provider has the same Google OAuth Client ID and Client Secret.');
console.log('  3. Google Cloud authorized JavaScript origin includes http://localhost:3000.');
console.log(
  `  4. Google Cloud authorized redirect URI includes ${
    projectRef
      ? `https://${projectRef}.supabase.co/auth/v1/callback`
      : 'https://<project-ref>.supabase.co/auth/v1/callback'
  }.`,
);
console.log('  5. Supabase URL Configuration includes Site URL http://localhost:3000.');
console.log('  6. Supabase Redirect URLs includes http://localhost:3000/**.');

if (failed.length || publicServiceRoleKeys.length) {
  console.log('\nMissing or placeholder values');
  for (const check of failed) {
    console.log(`  - ${check.key}`);
    const related = findRelatedKeys(merged, check.key);
    if (related.length) {
      console.log(`    related env names found: ${related.join(', ')}`);
    }
  }
  for (const key of publicServiceRoleKeys) {
    console.log(`  - remove public service-role env name: ${key}`);
  }
  process.exitCode = 1;
} else {
  console.log('\nAll required local env values are present. If Google login still fails with');
  console.log('"Provider (issuer "https://accounts.google.com") is not enabled", fix the');
  console.log('Supabase Google provider settings in the dashboard.');
}
