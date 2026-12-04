-- Migration: 010_add_location_seo_system
-- Purpose: Add programmatic State -> City -> Area SEO hierarchy, vehicle type slugs, landing rules, and dynamic footer config

USE travel_tempo_rental;

-- 1. Extend vehicle_types with SEO slug and indexability settings
ALTER TABLE vehicle_types
  ADD COLUMN slug VARCHAR(120) DEFAULT NULL AFTER name,
  ADD COLUMN is_indexable TINYINT(1) NOT NULL DEFAULT 1 AFTER slug,
  ADD COLUMN min_listings_for_index INT NOT NULL DEFAULT 1 AFTER is_indexable,
  ADD UNIQUE KEY uq_vehicle_types_slug (slug);

UPDATE vehicle_types
SET slug = LOWER(
  REPLACE(
    REPLACE(
      REPLACE(
        REPLACE(TRIM(name), ' ', '-'),
      '/', '-'),
    '&', 'and'),
  '--', '-')
)
WHERE slug IS NULL OR slug = '';

-- 2. States Table (Top-level SEO Location)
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

-- 3. Cities Table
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

-- 4. Areas Table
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

-- 5. Link columns & SEO slug on vehicles
ALTER TABLE vehicles
  ADD COLUMN slug VARCHAR(220) DEFAULT NULL AFTER vehicle_name,
  ADD COLUMN state_id INT UNSIGNED DEFAULT NULL AFTER merchant_id,
  ADD COLUMN city_id INT UNSIGNED DEFAULT NULL AFTER state_id,
  ADD COLUMN area_id INT UNSIGNED DEFAULT NULL AFTER city_id,
  ADD UNIQUE KEY uq_vehicles_slug (slug),
  ADD INDEX idx_vehicles_seo_loc (state_id, city_id, area_id);

-- 6. Programmatic SEO Landing Rules & Cached Listing Counts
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

-- 7. Store programmatic SEO templates & footer keyword config inside site_settings
ALTER TABLE site_settings
  ADD COLUMN seo_programmatic_config JSON DEFAULT NULL AFTER footer_scripts;

-- 8. Seed initial Gujarat -> Cities -> Areas hierarchy
INSERT INTO states (name, slug, status, is_indexable)
SELECT 'Gujarat', 'gujarat', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM states WHERE slug = 'gujarat');

SET @gujarat_id = (SELECT id FROM states WHERE slug = 'gujarat' LIMIT 1);

INSERT INTO cities (state_id, name, slug, status, is_popular, is_indexable)
SELECT @gujarat_id, 'Surat', 'surat', 'active', 1, 1
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE state_id = @gujarat_id AND slug = 'surat');

INSERT INTO cities (state_id, name, slug, status, is_popular, is_indexable)
SELECT @gujarat_id, 'Ahmedabad', 'ahmedabad', 'active', 1, 1
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE state_id = @gujarat_id AND slug = 'ahmedabad');

INSERT INTO cities (state_id, name, slug, status, is_popular, is_indexable)
SELECT @gujarat_id, 'Vadodara', 'vadodara', 'active', 0, 1
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE state_id = @gujarat_id AND slug = 'vadodara');

INSERT INTO cities (state_id, name, slug, status, is_popular, is_indexable)
SELECT @gujarat_id, 'Rajkot', 'rajkot', 'active', 0, 1
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE state_id = @gujarat_id AND slug = 'rajkot');

INSERT INTO cities (state_id, name, slug, status, is_popular, is_indexable)
SELECT @gujarat_id, 'Navsari', 'navsari', 'active', 0, 1
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE state_id = @gujarat_id AND slug = 'navsari');

INSERT INTO cities (state_id, name, slug, status, is_popular, is_indexable)
SELECT @gujarat_id, 'Vapi', 'vapi', 'active', 0, 1
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE state_id = @gujarat_id AND slug = 'vapi');

SET @surat_id = (SELECT id FROM cities WHERE state_id = @gujarat_id AND slug = 'surat' LIMIT 1);
SET @ahmedabad_id = (SELECT id FROM cities WHERE state_id = @gujarat_id AND slug = 'ahmedabad' LIMIT 1);

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Vesu', 'vesu', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'vesu');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Adajan', 'adajan', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'adajan');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Varachha', 'varachha', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'varachha');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Katargam', 'katargam', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'katargam');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Udhna', 'udhna', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'udhna');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Piplod', 'piplod', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'piplod');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @surat_id, 'Pandesara', 'pandesara', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @surat_id AND slug = 'pandesara');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @ahmedabad_id, 'Bopal', 'bopal', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @ahmedabad_id AND slug = 'bopal');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @ahmedabad_id, 'Maninagar', 'maninagar', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @ahmedabad_id AND slug = 'maninagar');

INSERT INTO areas (state_id, city_id, name, slug, status, is_indexable)
SELECT @gujarat_id, @ahmedabad_id, 'Satellite', 'satellite', 'active', 1
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE city_id = @ahmedabad_id AND slug = 'satellite');
