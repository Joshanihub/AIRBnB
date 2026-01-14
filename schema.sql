-- BNB SYSTEM — DATABASE SCHEMA (SaaS + Geo Optimized + Security Hardened)
-- Database: PostgreSQL

-- 1️⃣ USERS
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password_hash TEXT, -- For email/password login
  role VARCHAR(20) NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin')),
  business_name VARCHAR(100), -- For SaaS owners
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2️⃣ SERVICES (Amenities)
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

-- 3️⃣ ROOMS
CREATE TABLE rooms (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id), -- The BnB Owner (SaaS)
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price_per_night INTEGER NOT NULL,
  capacity INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  -- Geolocation
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4️⃣ ROOM IMAGES
CREATE TABLE room_images (
  id SERIAL PRIMARY KEY,
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5️⃣ ROOM ↔ SERVICES (Many-to-Many)
CREATE TABLE room_services (
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES services(id) ON DELETE CASCADE,
  PRIMARY KEY (room_id, service_id)
);

-- 6️⃣ BOOKINGS
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  room_id INTEGER REFERENCES rooms(id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (
    status IN ('pending', 'paid', 'confirmed', 'checked_in', 'checked_out', 'cancelled')
  ),
  total_amount INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7️⃣ PAYMENTS (M-PESA)
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  mpesa_transaction_id VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  amount INTEGER NOT NULL,
  status VARCHAR(20) CHECK (
    status IN ('pending', 'paid', 'failed')
  ),
  paid_at TIMESTAMP
);

-- 8️⃣ EXPENSES
CREATE TABLE expenses (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id), -- Linked to owner
  category VARCHAR(100) NOT NULL,
  amount INTEGER NOT NULL,
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9️⃣ REVIEWS
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 🔟 MARKETING OPT-INS
CREATE TABLE marketing_opt_ins (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR(20) CHECK (channel IN ('sms', 'email')),
  opted_in BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11️⃣ OTPs
CREATE TABLE otps (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  otp_hash TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 12️⃣ REMINDERS
CREATE TABLE reminders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  channel VARCHAR(10) CHECK (channel IN ('email', 'sms')),
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13️⃣ REFERRALS
CREATE TABLE referrals (
  id SERIAL PRIMARY KEY,
  referrer_id INT REFERENCES users(id),
  referee_contact VARCHAR(100),
  referral_code VARCHAR(20),
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
