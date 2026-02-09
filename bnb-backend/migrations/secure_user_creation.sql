-- Secure User Creation SQL Script
-- This script provides methods to create users with proper password hashing
-- Use pgcrypto for secure password hashing (bcrypt alternative)

-- Example SQL to create users with secure password hashing
-- Passwords are hashed using crypt() with gen_salt('bf') - Blowfish hashing (compatible with bcrypt)

-- Create Super Admin user
INSERT INTO users (
    email, 
    password_hash, 
    role, 
    name, 
    is_verified,
    is_active,
    created_at,
    updated_at
) VALUES (
    'superadmin@yourdomain.com',
    crypt('SuperAdminStrongPassword123!', gen_salt('bf')),
    'SUPER_ADMIN',
    'Platform Administrator',
    true,
    true,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create Host user
INSERT INTO users (
    email, 
    password_hash, 
    role, 
    name, 
    is_verified,
    is_active,
    created_at,
    updated_at
) VALUES (
    'host@example.com',
    crypt('HostPassword123!', gen_salt('bf')),
    'HOST',
    'Sample Host User',
    true,
    true,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create Client user
INSERT INTO users (
    email, 
    password_hash, 
    role, 
    name, 
    is_verified,
    is_active,
    created_at,
    updated_at
) VALUES (
    'client@example.com',
    crypt('ClientPassword123!', gen_salt('bf')),
    'CLIENT',
    'Sample Client User',
    true,
    true,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create additional test users for development (remove in production)
INSERT INTO users (
    email, 
    password_hash, 
    role, 
    name, 
    is_verified,
    is_active,
    created_at,
    updated_at
) VALUES 
    'admin.test@bnb.app',
    crypt('AdminTest123!', gen_salt('bf')),
    'SUPER_ADMIN',
    'Test Admin',
    true,
    true,
    NOW(),
    NOW(),
    
    'host.test@bnb.app',
    crypt('HostTest123!', gen_salt('bf')),
    'HOST',
    'Test Host',
    true,
    true,
    NOW(),
    NOW(),
    
    'client.test@bnb.app',
    crypt('ClientTest123!', gen_salt('bf')),
    'CLIENT',
    'Test Client',
    true,
    true,
    NOW(),
    NOW()
ON CONFLICT (email) DO NOTHING;

-- Maintenance SQL: Update password for existing user
-- Use this when you need to reset a password securely
UPDATE users 
SET password_hash = crypt('NewSecurePassword123!', gen_salt('bf')), updated_at = NOW()
WHERE email = 'user@example.com';

-- Verification queries to check user creation
SELECT 
    id, 
    email, 
    role, 
    name, 
    is_verified,
    is_active,
    created_at
FROM users 
WHERE role IN ('SUPER_ADMIN', 'HOST', 'CLIENT')
ORDER BY role, created_at DESC;

-- Check if pgcrypto extension is available
SELECT extname, extversion FROM pg_extension WHERE extname = 'pgcrypto';

-- Security notes:
-- 1. Always use strong passwords (minimum 12 characters with mixed case, numbers, symbols)
-- 2. The crypt() function with gen_salt('bf') provides bcrypt-compatible hashing
-- 3. Passwords are hashed with a unique salt for each user
-- 4. Never store plaintext passwords in the database
-- 5. Consider implementing password complexity requirements in your application
-- 6. Rotate admin passwords regularly
-- 7. Use environment variables for initial admin passwords in production

-- Production deployment checklist:
-- [ ] Remove or comment out test user creation
-- [ ] Change default passwords to strong, unique values
-- [ ] Set up proper backup procedures for user data
-- [ ] Implement rate limiting for login attempts
-- [ ] Set up monitoring for failed login attempts
-- [ ] Configure email verification for new user registration
-- [ ] Test password reset functionality
