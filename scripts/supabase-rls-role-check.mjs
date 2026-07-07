#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const envFiles = [
  '.env.local',
  '.env',
  path.join('bnb-backend', '.env.local'),
  path.join('bnb-backend', '.env'),
  path.join('bnb-mobile', '.env.local'),
  path.join('bnb-mobile', '.env'),
];

for (const file of envFiles) {
  const fullPath = path.join(process.cwd(), file);
  if (!fs.existsSync(fullPath)) continue;

  for (const line of fs.readFileSync(fullPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match || process.env[match[1]]) continue;

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;
const password = process.env.SUPABASE_TEST_USER_PASSWORD || 'TestPassword123!';

const accounts = [
  { email: 'client.test@bnb.app', role: 'CLIENT' },
  { email: 'host.test@bnb.app', role: 'HOST' },
  { email: 'admin.test@bnb.app', role: 'ADMIN' },
  { email: 'staff.test@bnb.app', role: 'STAFF' },
  { email: 'gatekeeper.test@bnb.app', role: 'GATEKEEPER' },
  { email: 'superadmin.test@bnb.app', role: 'SUPER_ADMIN' },
];

if (!supabaseUrl || !publishableKey || !password) {
  throw new Error('Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and SUPABASE_TEST_USER_PASSWORD.');
}

const fail = (message) => {
  console.error(`FAIL ${message}`);
  process.exitCode = 1;
};

const pass = (message) => console.log(`OK   ${message}`);

const checkAccount = async (account) => {
  const client = createClient(supabaseUrl, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: signIn, error: signInError } = await client.auth.signInWithPassword({
    email: account.email,
    password,
  });

  if (signInError || !signIn.session) {
    fail(`${account.email} sign-in failed: ${signInError?.message || 'no session'}`);
    return;
  }

  pass(`${account.email} signs in with Supabase Auth`);

  const { data: profile, error: profileError } = await client
    .from('users')
    .select('id,email,role,supabase_auth_id')
    .eq('supabase_auth_id', signIn.user.id)
    .single();

  if (profileError || !profile) {
    fail(`${account.email} cannot read own profile through RLS: ${profileError?.message || 'missing profile'}`);
    return;
  }

  if (profile.role !== account.role) {
    fail(`${account.email} expected role ${account.role}, got ${profile.role}`);
  } else {
    pass(`${account.email} has role ${account.role}`);
  }

  const rooms = await client.from('Room').select('id,name,owner_id').eq('is_active', true).eq('is_published', true).limit(3);
  if (rooms.error) {
    fail(`${account.email} cannot read public rooms through RLS: ${rooms.error.message}`);
  } else {
    pass(`${account.email} can read public rooms (${rooms.data.length})`);
  }

  if (account.role === 'HOST') {
    const hostRooms = await client.from('Room').select('id,name').eq('owner_id', profile.id);
    if (hostRooms.error) {
      fail(`${account.email} cannot read host-owned rooms: ${hostRooms.error.message}`);
    } else {
      pass(`${account.email} can read host-owned rooms (${hostRooms.data.length})`);
    }
  }

  if (['ADMIN', 'STAFF', 'GATEKEEPER', 'SUPER_ADMIN'].includes(account.role)) {
    const users = await client.from('users').select('id,email,role').limit(3);
    if (users.error) {
      fail(`${account.email} cannot read users as privileged role: ${users.error.message}`);
    } else {
      pass(`${account.email} can read users as privileged role (${users.data.length})`);
    }
  }

  await client.auth.signOut();
};

for (const account of accounts) {
  await checkAccount(account);
}

if (process.exitCode) {
  console.error('\nSupabase RLS role smoke check failed.');
} else {
  console.log('\nSupabase RLS role smoke check passed.');
}
