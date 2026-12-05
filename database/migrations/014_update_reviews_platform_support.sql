-- Migration: 014_update_reviews_platform_support
-- Purpose: Allow nullable vehicle_id and add review_type ('platform' | 'vehicle') on `reviews`

SET @vehicle_nullable := (
  SELECT IS_NULLABLE
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'reviews'
    AND COLUMN_NAME = 'vehicle_id'
  LIMIT 1
);

SET @ddl_nullable := IF(
  @vehicle_nullable = 'NO',
  'ALTER TABLE reviews MODIFY COLUMN vehicle_id INT UNSIGNED DEFAULT NULL',
  'SELECT 1'
);

PREPARE stmt_nullable FROM @ddl_nullable;
EXECUTE stmt_nullable;
DEALLOCATE PREPARE stmt_nullable;

SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'reviews'
    AND COLUMN_NAME = 'review_type'
);

SET @ddl_type := IF(
  @col_exists = 0,
  "ALTER TABLE reviews ADD COLUMN review_type ENUM('platform', 'vehicle') NOT NULL DEFAULT 'vehicle' AFTER vehicle_id, ADD INDEX idx_reviews_type (review_type)",
  'SELECT 1'
);

PREPARE stmt_type FROM @ddl_type;
EXECUTE stmt_type;
DEALLOCATE PREPARE stmt_type;

UPDATE reviews
SET review_type = CASE
  WHEN vehicle_id IS NULL THEN 'platform'
  ELSE 'vehicle'
END;
