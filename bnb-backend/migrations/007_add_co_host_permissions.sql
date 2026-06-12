-- Migration: Add co-host permissions system
-- Description: Create co_host_permissions table for managing co-host access and permissions

BEGIN;

-- Create co_host_permissions table
CREATE TABLE IF NOT EXISTS co_host_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  co_host_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Permissions
  can_manage_bookings BOOLEAN DEFAULT FALSE,
  can_view_analytics BOOLEAN DEFAULT FALSE,
  can_edit_listings BOOLEAN DEFAULT FALSE,
  can_manage_payments BOOLEAN DEFAULT FALSE,
  can_manage_messages BOOLEAN DEFAULT TRUE,

  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'revoked')),

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  joined_at TIMESTAMP WITH TIME ZONE,

  -- Unique constraint: one relationship per host-cohost pair
  UNIQUE(host_id, co_host_id),

  -- Ensure host and co_host are different
  CHECK (host_id != co_host_id)
);

-- Create index for faster lookups
CREATE INDEX idx_co_host_permissions_host_id ON co_host_permissions(host_id);
CREATE INDEX idx_co_host_permissions_co_host_id ON co_host_permissions(co_host_id);
CREATE INDEX idx_co_host_permissions_status ON co_host_permissions(status);

-- Create invitations table for tracking invites
CREATE TABLE IF NOT EXISTS co_host_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invited_email TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),

  -- Initial permissions to grant when accepted
  initial_permissions JSONB DEFAULT '{"can_manage_bookings": true, "can_view_analytics": false, "can_edit_listings": false, "can_manage_payments": false}'::jsonb,

  -- Expiry
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '30 days',
  accepted_at TIMESTAMP WITH TIME ZONE,

  UNIQUE(host_id, invited_email)
);

-- Create index for invitations
CREATE INDEX idx_co_host_invitations_host_id ON co_host_invitations(host_id);
CREATE INDEX idx_co_host_invitations_email ON co_host_invitations(invited_email);
CREATE INDEX idx_co_host_invitations_status ON co_host_invitations(status);

-- Enable RLS (Row Level Security)
ALTER TABLE co_host_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE co_host_invitations ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can see their own co-host relationships
CREATE POLICY "Users can view their co-host permissions"
  ON co_host_permissions FOR SELECT
  USING (host_id = auth.uid() OR co_host_id = auth.uid());

-- RLS Policy: Hosts can manage their co-host permissions
CREATE POLICY "Hosts can manage co-host permissions"
  ON co_host_permissions FOR ALL
  USING (host_id = auth.uid());

-- RLS Policy: Users can see invitations sent to them
CREATE POLICY "Users can view co-host invitations"
  ON co_host_invitations FOR SELECT
  USING (invited_email = (SELECT email FROM auth.users WHERE id = auth.uid()) OR host_id = auth.uid());

-- RLS Policy: Hosts can manage their co-host invitations
CREATE POLICY "Hosts can manage co-host invitations"
  ON co_host_invitations FOR ALL
  USING (host_id = auth.uid());

COMMIT;
