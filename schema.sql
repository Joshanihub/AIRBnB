-- BNB SYSTEM — DATABASE SCHEMA
-- Database: PostgreSQL

-- 1️⃣ USERS
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('client', 'admin')),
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
  name VARCHAR(100) NOT NULL,
  price_per_night INTEGER NOT NULL,
  capacity INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

-- 4️⃣ ROOM ↔ SERVICES (Many-to-Many)
CREATE TABLE room_services (
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES services(id) ON DELETE CASCADE,
  PRIMARY KEY (room_id, service_id)
);

-- 5️⃣ BOOKINGS
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  room_id INTEGER REFERENCES rooms(id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (
    status IN ('pending', 'paid', 'confirmed', 'cancelled', 'completed')
  ),
  total_amount INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6️⃣ PAYMENTS (M-PESA)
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

-- 7️⃣ EXPENSES
CREATE TABLE expenses (
  id SERIAL PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  amount INTEGER NOT NULL,
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8️⃣ REVIEWS
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9️⃣ MARKETING OPT-INS
CREATE TABLE marketing_opt_ins (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR(20) CHECK (channel IN ('sms', 'email')),
  opted_in BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
