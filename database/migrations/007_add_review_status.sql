-- Migration: 007_add_review_status
-- Purpose: Add moderation status to `reviews` so customer reviews require admin approval before appearing publicly

USE travel_tempo_rental;

ALTER TABLE reviews
  ADD COLUMN status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending' AFTER review_images,
  ADD INDEX idx_reviews_status (status);

-- Keep existing reviews approved by default
UPDATE reviews SET status = 'approved';
