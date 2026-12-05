-- Travel Tempo Rental (TempoWala) Database Schema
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

-- 2. Vehicle Types Table (Admin-managed Tempo Categories)
CREATE TABLE IF NOT EXISTS vehicle_types (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(120) DEFAULT NULL,
  is_indexable TINYINT(1) NOT NULL DEFAULT 1,
  min_listings_for_index INT NOT NULL DEFAULT 1,
  default_capacity VARCHAR(50) DEFAULT NULL,
  description VARCHAR(500) DEFAULT NULL,
  image VARCHAR(255) DEFAULT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vehicle_types_name (name),
  UNIQUE KEY uq_vehicle_types_slug (slug),
  INDEX idx_vehicle_types_status (status),
  INDEX idx_vehicle_types_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Vehicles Table (Tempos & Commercial Travel Vehicles)
CREATE TABLE IF NOT EXISTS vehicles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  merchant_id INT UNSIGNED NOT NULL,
  state_id INT UNSIGNED DEFAULT NULL,
  city_id INT UNSIGNED DEFAULT NULL,
  area_id INT UNSIGNED DEFAULT NULL,
  vehicle_type_id INT UNSIGNED DEFAULT NULL,
  vehicle_name VARCHAR(150) NOT NULL,
  slug VARCHAR(220) DEFAULT NULL,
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
  UNIQUE KEY uq_vehicles_slug (slug),
  INDEX idx_vehicles_merchant (merchant_id),
  INDEX idx_vehicles_type_id (vehicle_type_id),
  INDEX idx_vehicles_city_area (city, area),
  INDEX idx_vehicles_status (status),
  INDEX idx_vehicles_location (latitude, longitude),
  CONSTRAINT fk_vehicles_merchant
    FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_vehicles_type
    FOREIGN KEY (vehicle_type_id) REFERENCES vehicle_types(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Reviews Table (Customer Ratings & Feedback)
CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id INT UNSIGNED DEFAULT NULL,
  review_type ENUM('platform', 'vehicle') NOT NULL DEFAULT 'vehicle',
  reviewer_name VARCHAR(120) NOT NULL DEFAULT 'Guest',
  reviewer_mobile VARCHAR(20) DEFAULT NULL,
  reviewer_email VARCHAR(150) DEFAULT NULL,
  reviewer_city VARCHAR(100) DEFAULT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_text TEXT DEFAULT NULL,
  review_image VARCHAR(255) DEFAULT NULL,
  review_images JSON DEFAULT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reviews_vehicle (vehicle_id),
  INDEX idx_reviews_type (review_type),
  INDEX idx_reviews_rating (rating),
  INDEX idx_reviews_status (status),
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

-- 6. Site Settings Table (Global SEO, Social, Contact & Scripts Configuration)
CREATE TABLE IF NOT EXISTS site_settings (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  seo_title VARCHAR(200) NOT NULL DEFAULT 'TempoWala | Tempo Rental Near You',
  seo_description TEXT DEFAULT NULL,
  seo_keywords TEXT DEFAULT NULL,
  site_name VARCHAR(120) NOT NULL DEFAULT 'TempoWala',
  site_logo VARCHAR(255) DEFAULT NULL,
  footer_logo VARCHAR(255) DEFAULT NULL,
  share_banner VARCHAR(255) DEFAULT NULL,
  site_favicon VARCHAR(255) DEFAULT NULL,
  facebook_url VARCHAR(255) DEFAULT NULL,
  twitter_url VARCHAR(255) DEFAULT NULL,
  instagram_url VARCHAR(255) DEFAULT NULL,
  linkedin_url VARCHAR(255) DEFAULT NULL,
  youtube_url VARCHAR(255) DEFAULT NULL,
  contact_email VARCHAR(150) DEFAULT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  show_developed_by TINYINT(1) NOT NULL DEFAULT 1,
  developed_by_text VARCHAR(150) DEFAULT NULL,
  developed_by_link VARCHAR(255) DEFAULT NULL,
  header_scripts MEDIUMTEXT DEFAULT NULL,
  footer_scripts MEDIUMTEXT DEFAULT NULL,
  seo_programmatic_config JSON DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Inquiries Table (Contact Us Form Submissions)
CREATE TABLE IF NOT EXISTS inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  mobile_number VARCHAR(20) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  topic VARCHAR(160) NOT NULL,
  area VARCHAR(120) DEFAULT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'resolved') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_inquiries_status (status),
  INDEX idx_inquiries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Admin Notifications Table
CREATE TABLE IF NOT EXISTS admin_notifications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type VARCHAR(60) NOT NULL,
  title VARCHAR(180) NOT NULL,
  message VARCHAR(500) NOT NULL,
  reference_id INT UNSIGNED DEFAULT NULL,
  link VARCHAR(255) DEFAULT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_admin_notifications_read (is_read),
  INDEX idx_admin_notifications_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Blog Categories Table
CREATE TABLE IF NOT EXISTS blog_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_blog_categories_name (name),
  UNIQUE KEY uq_blog_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Blogs Table
CREATE TABLE IF NOT EXISTS blogs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(191) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  short_description TEXT DEFAULT NULL,
  content LONGTEXT NOT NULL,
  status ENUM('Draft', 'Published') NOT NULL DEFAULT 'Draft',
  banner_image VARCHAR(255) DEFAULT NULL,
  featured_image VARCHAR(255) DEFAULT NULL,
  featured_image_alt VARCHAR(255) DEFAULT NULL,
  author_name VARCHAR(120) NOT NULL DEFAULT 'TempoWala Team',
  tags JSON DEFAULT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  seo_title VARCHAR(255) DEFAULT NULL,
  meta_description TEXT DEFAULT NULL,
  focus_keyword VARCHAR(191) DEFAULT NULL,
  canonical_url VARCHAR(255) DEFAULT NULL,
  meta_robots VARCHAR(60) NOT NULL DEFAULT 'index, follow',
  og_title VARCHAR(255) DEFAULT NULL,
  og_description TEXT DEFAULT NULL,
  og_image VARCHAR(255) DEFAULT NULL,
  published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  category_id INT UNSIGNED DEFAULT NULL,
  related_vehicle_ids JSON DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_blogs_slug (slug),
  INDEX idx_blogs_status (status),
  INDEX idx_blogs_published_at (published_at),
  INDEX idx_blogs_featured (is_featured),
  INDEX idx_blogs_category (category_id),
  CONSTRAINT fk_blogs_category
    FOREIGN KEY (category_id) REFERENCES blog_categories(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. States Table (Top-level SEO Location)
CREATE TABLE IF NOT EXISTS states (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  is_indexable TINYINT(1) NOT NULL DEFAULT 1,
  seo_title VARCHAR(255) DEFAULT NULL,
  meta_description TEXT DEFAULT NULL,
  h1_title VARCHAR(255) DEFAULT NULL,
  intro_copy TEXT DEFAULT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_states_name (name),
  UNIQUE KEY uq_states_slug (slug),
  INDEX idx_states_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Cities Table
CREATE TABLE IF NOT EXISTS cities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  state_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  is_popular TINYINT(1) NOT NULL DEFAULT 0,
  is_indexable TINYINT(1) NOT NULL DEFAULT 1,
  seo_title VARCHAR(255) DEFAULT NULL,
  meta_description TEXT DEFAULT NULL,
  h1_title VARCHAR(255) DEFAULT NULL,
  intro_copy TEXT DEFAULT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cities_state_name (state_id, name),
  UNIQUE KEY uq_cities_state_slug (state_id, slug),
  INDEX idx_cities_state (state_id),
  INDEX idx_cities_status (status),
  INDEX idx_cities_popular (is_popular),
  CONSTRAINT fk_cities_state
    FOREIGN KEY (state_id) REFERENCES states(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Areas Table
CREATE TABLE IF NOT EXISTS areas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  state_id INT UNSIGNED DEFAULT NULL,
  city_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  is_indexable TINYINT(1) NOT NULL DEFAULT 1,
  seo_title VARCHAR(255) DEFAULT NULL,
  meta_description TEXT DEFAULT NULL,
  h1_title VARCHAR(255) DEFAULT NULL,
  intro_copy TEXT DEFAULT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_areas_city_name (city_id, name),
  UNIQUE KEY uq_areas_city_slug (city_id, slug),
  INDEX idx_areas_state (state_id),
  INDEX idx_areas_city (city_id),
  INDEX idx_areas_status (status),
  CONSTRAINT fk_areas_state
    FOREIGN KEY (state_id) REFERENCES states(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_areas_city
    FOREIGN KEY (city_id) REFERENCES cities(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Programmatic SEO Landing Rules & Cached Listing Counts
CREATE TABLE IF NOT EXISTS seo_landing_rules (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  state_id INT UNSIGNED DEFAULT NULL,
  city_id INT UNSIGNED DEFAULT NULL,
  area_id INT UNSIGNED DEFAULT NULL,
  vehicle_type_id INT UNSIGNED DEFAULT NULL,
  canonical_path VARCHAR(255) NOT NULL,
  page_type VARCHAR(40) NOT NULL,
  seo_title VARCHAR(255) DEFAULT NULL,
  meta_description TEXT DEFAULT NULL,
  h1_title VARCHAR(255) DEFAULT NULL,
  intro_copy TEXT DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_indexable TINYINT(1) NOT NULL DEFAULT 1,
  listing_count_cache INT NOT NULL DEFAULT 0,
  last_counted_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_seo_landing_rules_path (canonical_path),
  INDEX idx_seo_rules_lookup (page_type, is_active, is_indexable, listing_count_cache),
  INDEX idx_seo_rules_ids (state_id, city_id, area_id, vehicle_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
