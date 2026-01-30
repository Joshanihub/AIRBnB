-- BNB SYSTEM — DATABASE SCHEMA (Enterprise SaaS Ready + Archiving Support)
-- Database: PostgreSQL

-- 1️⃣ USERS
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password_hash TEXT,
  google_id VARCHAR(255) UNIQUE,
  role VARCHAR(20) NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin')),
  business_name VARCHAR(100),
  business_phone VARCHAR(20),
  bank_account_number VARCHAR(50),
  payout_preference VARCHAR(20) DEFAULT 'mpesa' CHECK (payout_preference IN ('mpesa', 'bank')),
  security_question TEXT,
  security_answer_hash TEXT,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2️⃣ SERVICES (Amenities)
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

-- 3️⃣ ROOMS
CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price_per_night INTEGER NOT NULL,
  capacity INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4️⃣ ROOM IMAGES
CREATE TABLE IF NOT EXISTS room_images (
  id SERIAL PRIMARY KEY,
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5️⃣ ROOM ↔ SERVICES
CREATE TABLE IF NOT EXISTS room_services (
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES services(id) ON DELETE CASCADE,
  PRIMARY KEY (room_id, service_id)
);

-- 6️⃣ BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  room_id INTEGER REFERENCES rooms(id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (
    status IN ('pending', 'paid', 'confirmed', 'checked_in', 'checked_out', 'cancelled')
  ),
  total_amount INTEGER NOT NULL,
  nav_status VARCHAR(20) DEFAULT 'idle' CHECK (nav_status IN ('en_route', 'arrived', 'idle')),
  last_known_lat DECIMAL(9,6),
  last_known_lng DECIMAL(9,6),
  is_archived BOOLEAN DEFAULT FALSE, -- ARCHIVING SUPPORT
  archived_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7️⃣ PAYMENTS (M-PESA & CARD)
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  mpesa_transaction_id VARCHAR(100) UNIQUE,
  card_last4 VARCHAR(4),
  phone VARCHAR(20),
  amount INTEGER NOT NULL,
  method VARCHAR(20) CHECK (method IN ('mpesa', 'card')),
  status VARCHAR(20) CHECK (
    status IN ('pending', 'paid', 'failed')
  ),
  paid_at TIMESTAMP
);

-- 8️⃣ EXPENSES
CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id),
  category VARCHAR(100) NOT NULL,
  amount INTEGER NOT NULL,
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9️⃣ REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 🔟 NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- 'info', 'success', 'warning', 'offer'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  redirect_url VARCHAR(255),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1️⃣1️⃣ OFFERS & REFERRALS
CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id), -- Admin who created it
  type VARCHAR(50) CHECK (type IN ('signup', 'referral', 'subscription')),
  discount_percent INTEGER NOT NULL,
  valid_until TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS referrals (
  id SERIAL PRIMARY KEY,
  referrer_id INTEGER REFERENCES users(id),
  referee_contact VARCHAR(100),
  referral_code VARCHAR(50) UNIQUE,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1️⃣2️⃣ SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(20) CHECK (plan IN ('monthly', 'yearly')),
  status VARCHAR(20) DEFAULT 'active',
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP
);

-- 1️⃣3️⃣ SECURITY & AUTH
CREATE TABLE IF NOT EXISTS password_resets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS security_tickets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'open', -- 'open', 'resolved'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS account_deletions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1️⃣4️⃣ MAINTENANCE
CREATE TABLE IF NOT EXISTS maintenance_requests (
  id SERIAL PRIMARY KEY,
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1️⃣5️⃣ EXPERIENCES
CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  category VARCHAR(20) NOT NULL CHECK (category IN ('safari', 'activity', 'tour', 'water_sport')),
  price INTEGER NOT NULL,
  duration VARCHAR(50),
  address TEXT,
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6),
  is_active BOOLEAN DEFAULT TRUE,
  test_session_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1️⃣6️⃣ EXPERIENCE IMAGES
CREATE TABLE IF NOT EXISTS experience_images (
  id SERIAL PRIMARY KEY,
  experience_id INTEGER REFERENCES experiences(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Update bookings to include experience_id
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS experience_id INTEGER REFERENCES experiences(id);

-- 1️⃣7️⃣ PHONE OTP
CREATE TABLE IF NOT EXISTS phone_otp (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,
  otp VARCHAR(10) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
