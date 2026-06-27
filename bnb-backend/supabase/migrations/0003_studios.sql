-- Create property category types (Studios System)
CREATE TYPE property_category AS ENUM (
    'STUDIO', 
    'APARTMENT', 
    'VILLA', 
    'HOTEL_ROOM', 
    'GUESTHOUSE', 
    'BEACH_HOUSE', 
    'FARM_STAY', 
    'TREEHOUSE', 
    'PENTHOUSE', 
    'SAFARI_CAMP'
);

CREATE TABLE studio_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name property_category NOT NULL UNIQUE,
    description TEXT,
    icon_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Note: 'studios' logic in terms of the prompt's "Studios System" maps directly to 
-- categories that rooms can belong to, rather than a separate `studios` table 
-- that rooms belong under. Or a `studios` table could act as a specific property grouping.
-- Based on standard schemas, we will map rooms to these categories.
