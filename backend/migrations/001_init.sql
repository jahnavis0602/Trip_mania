-- =========================================================
-- 001_init.sql - Initialize Database Schema
-- =========================================================

-- -------------------------
-- 1️⃣ Users Table
-- -------------------------
-- 001_init.sql (Updated Users Table)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  firebase_uid VARCHAR(128) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  preferences JSONB DEFAULT '{}'::jsonb,
  travel_profile JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP DEFAULT NOW()
);

-- -------------------------
-- 2️⃣ Trips Table
-- -------------------------
CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  itinerary JSONB DEFAULT '{}'::jsonb,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- -------------------------
-- 3️⃣ Search History Table
-- -------------------------
CREATE TABLE IF NOT EXISTS search_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  results JSONB DEFAULT '{}'::jsonb,
  searched_at TIMESTAMP DEFAULT NOW()
);

-- -------------------------
-- 4️⃣ Indexes (optional but recommended)
-- -------------------------
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);

-- =========================================================
-- ✅ Database schema initialized successfully
-- =========================================================
