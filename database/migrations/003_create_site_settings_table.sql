-- Migration: 003_create_site_settings_table
-- Purpose: Create `site_settings` table for Admin Settings (SEO & Identity, Social Media, Contact Information, Scripts & Advanced)

USE travel_tempo_rental;

CREATE TABLE IF NOT EXISTS site_settings (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  seo_title VARCHAR(200) NOT NULL DEFAULT 'Happy Traveller | Tempo Rental Near You',
  seo_description TEXT DEFAULT NULL,
  seo_keywords TEXT DEFAULT NULL,
  site_name VARCHAR(120) NOT NULL DEFAULT 'Happy Traveller',
  site_logo VARCHAR(255) DEFAULT NULL,
  share_banner VARCHAR(255) DEFAULT NULL,
  site_favicon VARCHAR(255) DEFAULT NULL,
  facebook_url VARCHAR(255) DEFAULT NULL,
  twitter_url VARCHAR(255) DEFAULT NULL,
  instagram_url VARCHAR(255) DEFAULT NULL,
  linkedin_url VARCHAR(255) DEFAULT NULL,
  youtube_url VARCHAR(255) DEFAULT NULL,
  contact_email VARCHAR(150) DEFAULT NULL,
  contact_phone VARCHAR(30) DEFAULT NULL,
  office_address VARCHAR(255) DEFAULT NULL,
  show_developed_by TINYINT(1) NOT NULL DEFAULT 1,
  developed_by_text VARCHAR(150) DEFAULT NULL,
  developed_by_link VARCHAR(255) DEFAULT NULL,
  header_scripts MEDIUMTEXT DEFAULT NULL,
  footer_scripts MEDIUMTEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO site_settings (
  id,
  seo_title,
  seo_description,
  seo_keywords,
  site_name,
  contact_email,
  contact_phone,
  office_address,
  show_developed_by,
  developed_by_text,
  developed_by_link
) VALUES (
  1,
  'Happy Traveller | Tempo Rental Near You in Surat',
  'Book verified local Mini Tempos, Tata Ace, 12-17 Ft carriers, and luxury Tempo Travellers across Surat with direct owner calling and zero brokerage.',
  'Happy Traveller, tempo rental Surat, mini tempo, Tata Ace, Tempo Traveller, goods carrier',
  'Happy Traveller',
  'support@happytraveller.in',
  '+91 98765 43210',
  'Adajan, Surat, Gujarat 395009',
  1,
  'Codelock Solutions',
  'https://codelocksolutions.com/'
);
