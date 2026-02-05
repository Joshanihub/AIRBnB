-- ROLE SEPARATION ENFORCEMENT SCRIPT
-- This script ensures proper role separation and cleans up any mixed roles

-- 1. Check for users with mixed roles (Super Admin + Host attributes)
SELECT 
    id, 
    email, 
    role, 
    host_approved,
    business_name,
    COUNT(*) as issues
FROM users 
WHERE role = 'super_admin' 
    AND (
        host_approved IS NOT NULL 
        OR host_approved = true
        OR business_name IS NOT NULL
        OR business_name != ''
    )
GROUP BY id, email, role, host_approved, business_name;

-- 2. Clean up Super Admins with host attributes
UPDATE users 
SET 
    host_approved = NULL,
    business_name = NULL,
    business_phone = NULL,
    bank_account_number = NULL,
    payout_preference = NULL,
    is_superhost = NULL
WHERE role = 'super_admin' AND (
    host_approved IS NOT NULL 
    OR business_name IS NOT NULL
    OR business_phone IS NOT NULL
    OR bank_account_number IS NOT NULL
);

-- 3. Ensure no hosts have super_admin privileges they shouldn't have
-- (This is more of a data integrity check)

-- 4. Create indexes for better performance on role-based queries
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_host_approved ON users(host_approved) WHERE host_approved IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_role_approved ON users(role, host_approved) WHERE host_approved IS NOT NULL;

-- 5. Add check constraints to prevent role mixing (PostgreSQL)
DO $$ 
BEGIN
    -- Add constraint to prevent Super Admins from having host attributes
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'super_admin_no_host_attributes'
    ) THEN
        ALTER TABLE users ADD CONSTRAINT super_admin_no_host_attributes 
        CHECK (
            NOT (
                role = 'super_admin' AND (
                    (host_approved IS NOT NULL AND host_approved = true) OR
                    (business_name IS NOT NULL AND business_name != '') OR
                    (business_phone IS NOT NULL AND business_phone != '') OR
                    (bank_account_number IS NOT NULL AND bank_account_number != '')
                )
            )
        );
    END IF;
END $$;

-- 6. Verify role separation after cleanup
SELECT 
    role,
    COUNT(*) as total_users,
    COUNT(CASE WHEN host_approved = true THEN 1 END) as approved_hosts,
    COUNT(CASE WHEN business_name IS NOT NULL AND business_name != '' THEN 1 END) as with_business,
    COUNT(CASE WHEN is_verified = true THEN 1 END) as verified_users
FROM users 
GROUP BY role 
ORDER BY role;

-- 7. Check for any orphaned data that might need cleanup
-- Properties owned by Super Admins (should not exist)
SELECT COUNT(*) as super_admin_properties
FROM rooms r
JOIN users u ON r.owner_id = u.id 
WHERE u.role = 'super_admin';

-- Bookings made by Super Admins (should not exist)  
SELECT COUNT(*) as super_admin_bookings
FROM bookings b
JOIN users u ON b.user_id = u.id
WHERE u.role = 'super_admin';

-- 8. Create audit log entry for this cleanup
INSERT INTO audit_logs (user_id, action, entity, new_values, created_at)
SELECT 
    1, -- Assuming there's a system admin with ID 1, adjust as needed
    'ROLE_SEPARATION_CLEANUP',
    'SYSTEM',
    json_build_object(
        'script_run_at', NOW(),
        'purpose', 'Ensure Super Admin and Host role separation',
        'actions_taken', ARRAY[
            'Cleaned Super Admin host attributes',
            'Added role separation constraints',
            'Created performance indexes'
        ]
    ),
    NOW()
WHERE EXISTS (SELECT 1 FROM users WHERE role = 'super_admin');

-- 9. Final verification query
SELECT 
    'Role Separation Status' as status,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM users 
            WHERE role = 'super_admin' AND host_approved = true
        ) THEN 'FAILED - Super Admins with host approval'
        WHEN EXISTS (
            SELECT 1 FROM users 
            WHERE role = 'super_admin' AND business_name IS NOT NULL
        ) THEN 'FAILED - Super Admins with business names'
        ELSE 'SUCCESS - Role separation enforced'
    END as result;
