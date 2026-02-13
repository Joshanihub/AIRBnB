/**
 * Development User Seeding Script
 * Creates clean, non-overlapping development credentials
 * 
 * WARNING: Only run in development environment
 * DO NOT run in production
 */

import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { AUTH_CONFIG, UserRole, AuthProvider } from '../config/auth.config.js';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const SALT_ROUNDS = 12;

interface DevUser {
  email?: string;
  phone?: string;
  password?: string;
  role: UserRole;
  authProvider: AuthProvider;
  googleId?: string;
}

async function clearExistingDevUsers(): Promise<void> {
  console.log('🗑️  Clearing existing development users...');

  const devEmails = [
    AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_EMAIL.email,
    AUTH_CONFIG.DEV_CREDENTIALS.HOST_EMAIL.email,
    AUTH_CONFIG.DEV_CREDENTIALS.SUPER_ADMIN.email
  ];

  const devPhones = [
    AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_PHONE.phone,
    AUTH_CONFIG.DEV_CREDENTIALS.HOST_PHONE.phone
  ];

  try {
    await pool.query(
      'DELETE FROM users WHERE email = ANY($1) OR phone = ANY($2)',
      [devEmails, devPhones]
    );
    console.log('✅ Existing dev users cleared');
  } catch (error) {
    console.error('❌ Error clearing dev users:', error);
    throw error;
  }
}

async function createDevUser(user: DevUser): Promise<void> {
  const {
    email,
    phone,
    password,
    role,
    authProvider,
    googleId
  } = user;

  let passwordHash: string | null = null;

  // Hash password if provided
  if (password) {
    passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (
        email,
        phone,
        password_hash,
        role,
        auth_provider,
        google_id,
        is_active,
        is_verified,
        created_at,
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING id, email, phone, role, auth_provider`,
      [
        email || null,
        phone || null,
        passwordHash,
        role,
        authProvider,
        googleId || null,
        true, // is_active
        true  // is_verified (skip verification for dev users)
      ]
    );

    const identifier = email || phone || googleId;
    console.log(`✅ Created ${role}: ${identifier}`);
  } catch (error: any) {
    console.error(`❌ Error creating ${role} user:`, error.message);
    throw error;
  }
}

async function seedDevUsers(): Promise<void> {
  console.log('🌱 Seeding development users...\n');

  // Environment check
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ CANNOT seed dev users in production environment!');
    process.exit(1);
  }

  try {
    // Clear existing dev users
    await clearExistingDevUsers();
    console.log('');

    // Seed CLIENT (Email)
    await createDevUser({
      email: AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_EMAIL.email,
      password: AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_EMAIL.password,
      role: UserRole.CLIENT,
      authProvider: AuthProvider.EMAIL
    });

    // Seed CLIENT (Phone)
    await createDevUser({
      phone: AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_PHONE.phone,
      role: UserRole.CLIENT,
      authProvider: AuthProvider.PHONE
    });

    // Seed HOST (Email)
    await createDevUser({
      email: AUTH_CONFIG.DEV_CREDENTIALS.HOST_EMAIL.email,
      password: AUTH_CONFIG.DEV_CREDENTIALS.HOST_EMAIL.password,
      role: UserRole.HOST,
      authProvider: AuthProvider.EMAIL
    });

    // Seed HOST (Phone)
    await createDevUser({
      phone: AUTH_CONFIG.DEV_CREDENTIALS.HOST_PHONE.phone,
      role: UserRole.HOST,
      authProvider: AuthProvider.PHONE
    });

    // Seed SUPER_ADMIN (Email only - NO registration allowed)
    await createDevUser({
      email: AUTH_CONFIG.DEV_CREDENTIALS.SUPER_ADMIN.email,
      password: AUTH_CONFIG.DEV_CREDENTIALS.SUPER_ADMIN.password,
      role: UserRole.SUPER_ADMIN,
      authProvider: AuthProvider.EMAIL
    });

    console.log('\n✅ Development users seeded successfully!\n');
    console.log('📋 Development Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n👤 CLIENT (Email):');
    console.log(`   Email: ${AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_EMAIL.email}`);
    console.log(`   Password: ${AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_EMAIL.password}`);
    console.log('\n📱 CLIENT (Phone):');
    console.log(`   Phone: ${AUTH_CONFIG.DEV_CREDENTIALS.CLIENT_PHONE.phone}`);
    console.log(`   OTP: Dynamic (request via SMS)`);
    console.log('\n🏠 HOST (Email):');
    console.log(`   Email: ${AUTH_CONFIG.DEV_CREDENTIALS.HOST_EMAIL.email}`);
    console.log(`   Password: ${AUTH_CONFIG.DEV_CREDENTIALS.HOST_EMAIL.password}`);
    console.log('\n📱 HOST (Phone):');
    console.log(`   Phone: ${AUTH_CONFIG.DEV_CREDENTIALS.HOST_PHONE.phone}`);
    console.log(`   OTP: Dynamic (request via SMS)`);
    console.log('\n🔐 SUPER ADMIN (Login Only - NO Registration):');
    console.log(`   Email: ${AUTH_CONFIG.DEV_CREDENTIALS.SUPER_ADMIN.email}`);
    console.log(`   Password: ${AUTH_CONFIG.DEV_CREDENTIALS.SUPER_ADMIN.password}`);
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run seeding
seedDevUsers()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
