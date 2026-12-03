-- Travel Tempo Rental (Happy Traveller) Database Schema
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS travel_tempo_rental
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE travel_tempo_rental;

-- 1. Merchants Table (Tempo Owners)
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

-- 2. Vehicles Table (Tempos & Commercial Travel Vehicles)
CREATE TABLE IF NOT EXISTS vehicles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  merchant_id INT UNSIGNED NOT NULL,
  vehicle_name VARCHAR(150) NOT NULL,
  vehicle_type VARCHAR(80) NOT NULL,
  vehicle_number VARCHAR(30) NOT NULL,
  vehicle_capacity VARCHAR(50) NOT NULL,
  description TEXT DEFAULT NULL,
  vehicle_photos JSON DEFAULT NULL,
  city VARCHAR(100) NOT NULL DEFAULT 'Surat',
  area VARCHAR(120) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  latitude DECIMAL(10, 7) DEFAULT NULL,
  longitude DECIMAL(10, 7) DEFAULT NULL,
  status ENUM('active', 'inactive', 'busy') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vehicles_number (vehicle_number),
  INDEX idx_vehicles_merchant (merchant_id),
  INDEX idx_vehicles_type (vehicle_type),
  INDEX idx_vehicles_city_area (city, area),
  INDEX idx_vehicles_status (status),
  INDEX idx_vehicles_location (latitude, longitude),
  CONSTRAINT fk_vehicles_merchant
    FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Reviews Table (Customer Ratings & Feedback)
CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id INT UNSIGNED NOT NULL,
  reviewer_name VARCHAR(120) NOT NULL DEFAULT 'Guest',
  reviewer_mobile VARCHAR(20) DEFAULT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_text TEXT DEFAULT NULL,
  review_image VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reviews_vehicle (vehicle_id),
  INDEX idx_reviews_rating (rating),
  CONSTRAINT fk_reviews_vehicle
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Admins Table (Admin Panel Accounts & Email OTP state)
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
