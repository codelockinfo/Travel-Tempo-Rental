-- Migration: 008_add_blogs
-- Purpose: Add blog_categories and blogs tables (Findora-style blog publishing & SEO)

USE travel_tempo_rental;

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
  author_name VARCHAR(120) NOT NULL DEFAULT 'Happy Traveller Team',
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

INSERT IGNORE INTO blog_categories (name, slug) VALUES
  ('Tempo Rental Guides', 'tempo-rental-guides'),
  ('House Shifting Tips', 'house-shifting-tips'),
  ('Commercial Cargo', 'commercial-cargo'),
  ('Outstation Travel', 'outstation-travel');
