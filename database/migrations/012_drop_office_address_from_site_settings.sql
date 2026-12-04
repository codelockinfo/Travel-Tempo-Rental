-- Migration: 012_drop_office_address_from_site_settings
-- Purpose: Remove unused office_address column from site_settings

USE travel_tempo_rental;

ALTER TABLE site_settings
  DROP COLUMN office_address;
