-- Migration: 006_add_review_fields_and_images
-- Purpose: Add reviewer_email, reviewer_city, and multiple review_images JSON column to `reviews`

USE travel_tempo_rental;

ALTER TABLE reviews
  ADD COLUMN reviewer_email VARCHAR(150) DEFAULT NULL AFTER reviewer_mobile,
  ADD COLUMN reviewer_city VARCHAR(100) DEFAULT NULL AFTER reviewer_email,
  ADD COLUMN review_images JSON DEFAULT NULL AFTER review_image;
