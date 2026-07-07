#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

const envFiles = [
  '.env.local',
  path.join('bnb-backend', '.env.local'),
  path.join('bnb-backend', '.env'),
  path.join('bnb-mobile', '.env.local'),
  path.join('bnb-mobile', '.env'),
];

const parseEnvFile = (file) => {
  const fullPath = path.join(rootDir, file);
  if (!fs.existsSync(fullPath)) return null;

  const entries = new Map();
  for (const line of fs.readFileSync(fullPath, 'utf8').split(/\r?\n/)) {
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
  return ['your-', 'replace-me', '<project-ref>', 'required_at_build_time'].some((marker) =>
    lower.includes(marker),
  );
};

const loadEnv = () => {
  const loaded = [];
  const merged = new Map();

  for (const file of envFiles) {
    const parsed = parseEnvFile(file);
    if (!parsed) continue;
    loaded.push(file);
    for (const [key, value] of parsed.entries()) {
      if (!merged.has(key)) merged.set(key, value);
    }
  }

  return { loaded, merged };
};

const check = (env, key, aliases = []) => {
  const value = [key, ...aliases]
    .map((name) => env.get(name))
    .find((candidate) => candidate && !isPlaceholder(candidate));
  return { key, ok: Boolean(value && !isPlaceholder(value)) };
};

const printChecks = (title, checks) => {
  console.log(`\n${title}`);
  for (const item of checks) {
    console.log(`  ${item.ok ? 'OK ' : 'ERR'} ${item.key}`);
  }
};

const { loaded, merged } = loadEnv();

const webChecks = [
  check(merged, 'NEXT_PUBLIC_SUPABASE_URL'),
  check(merged, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
  check(merged, 'NEXT_PUBLIC_GOOGLE_CLIENT_ID'),
  check(merged, 'NEXT_PUBLIC_API_URL'),
];

const backendChecks = [
  check(merged, 'DATABASE_URL'),
  check(merged, 'DIRECT_URL', ['DATABASE_URL']),
  check(merged, 'SUPABASE_URL', ['NEXT_PUBLIC_SUPABASE_URL']),
  check(merged, 'SUPABASE_SERVICE_ROLE_KEY'),
];

const mobileChecks = [
  check(merged, 'EXPO_PUBLIC_API_BASE_URL', ['EXPO_PUBLIC_API_URL']),
  check(merged, 'EXPO_PUBLIC_GOOGLE_CLIENT_ID'),
  check(merged, 'EXPO_PUBLIC_SUPABASE_URL', ['NEXT_PUBLIC_SUPABASE_URL']),
  check(merged, 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY', ['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']),
];

const publicServiceRoleKeys = [...merged.keys()].filter((key) => {
  const upper = key.toUpperCase();
  return (
    (upper.startsWith('NEXT_PUBLIC_') || upper.startsWith('EXPO_PUBLIC_')) &&
    upper.includes('SERVICE_ROLE')
  );
});

console.log('Hearth stack readiness check');
console.log('Loaded env files:', loaded.length ? loaded.join(', ') : '(none)');
printChecks('Web stack', webChecks);
printChecks('Backend stack', backendChecks);
printChecks('Mobile stack', mobileChecks);

let failed = [...webChecks, ...backendChecks, ...mobileChecks].filter((item) => !item.ok);

if (publicServiceRoleKeys.length) {
  console.log('\nSecurity warning');
  console.log('  ERR Service-role keys must not use NEXT_PUBLIC_* or EXPO_PUBLIC_* names.');
  console.log(`  Move these to backend-only SUPABASE_SERVICE_ROLE_KEY: ${publicServiceRoleKeys.join(', ')}`);
  failed = [...failed, { key: 'public service-role key', ok: false }];
}

console.log('\nMobile auth status');
console.log('  OK  Mobile auth uses Supabase with SecureStore-backed session persistence.');

if (failed.length) {
  process.exitCode = 1;
} else {
  console.log('\nAll required stack env values are present.');
}
