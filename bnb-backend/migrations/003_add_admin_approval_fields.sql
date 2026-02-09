-- Add missing fields for admin approval workflows
-- Migration script for admin approval functionality

-- Add admin approval fields to Room table
ALTER TABLE rooms 
ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS admin_approved_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS admin_approved_by INTEGER REFERENCES users(id),
ADD COLUMN IF NOT EXISTS suspension_reason TEXT;

-- Add admin approval fields to Booking table  
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS admin_approved BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS admin_approved_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS admin_approved_by INTEGER REFERENCES users(id);

-- Add verification fields to Payment table
ALTER TABLE payments
ADD COLUMN IF NOT EXISTS verified_by INTEGER REFERENCES users(id),
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;

-- Add verification fields to User table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS verified_by INTEGER REFERENCES users(id),
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_rooms_admin_approved ON rooms(admin_approved);
CREATE INDEX IF NOT EXISTS idx_bookings_admin_approved ON bookings(admin_approved);
CREATE INDEX IF NOT EXISTS idx_payments_verified_by ON payments(verified_by);
CREATE INDEX IF NOT EXISTS idx_users_verified_by ON users(verified_by);
