-- Migration: 001_setup_admin_and_merchants_schema
-- Purpose: Phase 1 Admin Panel database setup — create `admins` (with Email OTP columns) and `merchants`,
--          migrate vehicle owners from `users` to `merchants`, move reviewer details into `reviews`, and drop `users`.

USE travel_tempo_rental;

-- 1. Create `merchants` table
CREATE TABLE IF NOT EXISTS merchants (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  mobile_number VARCHAR(20) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  password_hash VARCHAR(255) DEFAULT NULL,
  status ENUM('active', 'blocked') NOT NULL DEFAULT 'active',
  profile_image VARCHAR(255) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  city VARCHAR(100) NOT NULL DEFAULT 'Surat',
  area VARCHAR(120) DEFAULT NULL,
  latitude DECIMAL(10, 7) DEFAULT NULL,
  longitude DECIMAL(10, 7) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_merchants_mobile (mobile_number),
  UNIQUE KEY uq_merchants_email (email),
  INDEX idx_merchants_status (status),
  INDEX idx_merchants_city_area (city, area),
  INDEX idx_merchants_location (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Migrate vehicle owners from `users` into `merchants` (preserving IDs)
INSERT IGNORE INTO merchants (
  id, name, mobile_number, email, profile_image, address, city, area, latitude, longitude, created_at, updated_at
)
SELECT DISTINCT
  u.id, u.name, u.mobile_number, u.email, u.profile_image, u.address, u.city, u.area, u.latitude, u.longitude, u.created_at, u.updated_at
FROM users u
INNER JOIN vehicles v ON v.user_id = u.id;

-- 3. Re-point `vehicles` from `users(id)` to `merchants(id)`
ALTER TABLE vehicles
  DROP FOREIGN KEY fk_vehicles_user,
  DROP INDEX idx_vehicles_user,
  CHANGE COLUMN user_id merchant_id INT UNSIGNED NOT NULL,
  ADD INDEX idx_vehicles_merchant (merchant_id),
  ADD CONSTRAINT fk_vehicles_merchant
    FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE;

-- 4. Move reviewer info into `reviews` and detach from `users`
ALTER TABLE reviews
  ADD COLUMN reviewer_name VARCHAR(120) NOT NULL DEFAULT 'Guest' AFTER vehicle_id,
  ADD COLUMN reviewer_mobile VARCHAR(20) DEFAULT NULL AFTER reviewer_name;

UPDATE reviews r
INNER JOIN users u ON u.id = r.user_id
SET r.reviewer_name = u.name,
    r.reviewer_mobile = u.mobile_number;

ALTER TABLE reviews
  DROP FOREIGN KEY fk_reviews_user,
  DROP INDEX idx_reviews_user,
  DROP COLUMN user_id;

-- 5. Drop legacy `users` table
DROP TABLE IF EXISTS users;

-- 6. Create `admins` table (with Email OTP columns) and seed default admin
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  status ENUM('active', 'blocked') NOT NULL DEFAULT 'active',
  otp_hash VARCHAR(255) DEFAULT NULL,
  otp_expires_at DATETIME DEFAULT NULL,
  otp_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email),
  INDEX idx_admins_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO admins (name, email, status)
VALUES ('Happy Traveller Admin', 'codelock2021@gmail.com', 'active');
