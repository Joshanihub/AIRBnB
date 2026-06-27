-- Create custom types for user roles
CREATE TYPE user_role AS ENUM ('CLIENT', 'HOST', 'ADMIN', 'SUPER_ADMIN', 'GATEKEEPER');

-- Create profiles table syncing with auth.users
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    phone_number TEXT,
    role user_role NOT NULL DEFAULT 'CLIENT',
    avatar_url TEXT,
    bio TEXT,
    location TEXT,
    is_verified BOOLEAN DEFAULT false,
    two_factor_enabled BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Note: RLS policies will be applied in a separate migration script.
