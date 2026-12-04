-- Migration: 011_rename_brand_to_tempowala
-- Purpose: Update default brand name from Happy Traveller to TempoWala in existing DB rows

USE travel_tempo_rental;

UPDATE site_settings
SET
  site_name = REPLACE(site_name, 'Happy Traveller', 'TempoWala'),
  seo_title = REPLACE(seo_title, 'Happy Traveller', 'TempoWala'),
  seo_keywords = REPLACE(seo_keywords, 'Happy Traveller', 'TempoWala')
WHERE id = 1;

UPDATE blogs
SET
  author_name = REPLACE(author_name, 'Happy Traveller', 'TempoWala'),
  title = REPLACE(title, 'Happy Traveller', 'TempoWala'),
  short_description = REPLACE(short_description, 'Happy Traveller', 'TempoWala'),
  content = REPLACE(content, 'Happy Traveller', 'TempoWala');

UPDATE admins
SET name = REPLACE(name, 'Happy Traveller', 'TempoWala')
WHERE name LIKE '%Happy Traveller%';
