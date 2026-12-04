-- Migration: 010_add_footer_logo_to_site_settings
-- Purpose: Add optional footer_logo column to site_settings for separate footer branding

USE travel_tempo_rental;

ALTER TABLE site_settings
  ADD COLUMN footer_logo VARCHAR(255) DEFAULT NULL AFTER site_logo;
