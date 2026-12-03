-- Migration: 002_remove_vehicle_type_and_number
-- Purpose: Remove deprecated `vehicle_type` and `vehicle_number` columns and their indexes from `vehicles`,
--          since `vehicle_name` and `vehicle_capacity` are used directly.

USE travel_tempo_rental;

-- Drop `idx_vehicles_type` index if it exists
SET @has_idx_type := (
  SELECT COUNT(*)
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'vehicles'
    AND INDEX_NAME = 'idx_vehicles_type'
);
SET @sql_drop_idx_type := IF(
  @has_idx_type > 0,
  'ALTER TABLE vehicles DROP INDEX idx_vehicles_type',
  'SELECT 1'
);
PREPARE stmt_idx_type FROM @sql_drop_idx_type;
EXECUTE stmt_idx_type;
DEALLOCATE PREPARE stmt_idx_type;

-- Drop `vehicle_type` column if it exists
SET @has_col_type := (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'vehicles'
    AND COLUMN_NAME = 'vehicle_type'
);
SET @sql_drop_col_type := IF(
  @has_col_type > 0,
  'ALTER TABLE vehicles DROP COLUMN vehicle_type',
  'SELECT 1'
);
PREPARE stmt_col_type FROM @sql_drop_col_type;
EXECUTE stmt_col_type;
DEALLOCATE PREPARE stmt_col_type;

-- Drop `uq_vehicles_number` index if it exists
SET @has_uq_num := (
  SELECT COUNT(*)
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'vehicles'
    AND INDEX_NAME = 'uq_vehicles_number'
);
SET @sql_drop_uq_num := IF(
  @has_uq_num > 0,
  'ALTER TABLE vehicles DROP INDEX uq_vehicles_number',
  'SELECT 1'
);
PREPARE stmt_uq_num FROM @sql_drop_uq_num;
EXECUTE stmt_uq_num;
DEALLOCATE PREPARE stmt_uq_num;

-- Drop `vehicle_number` column if it exists
SET @has_col_num := (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'vehicles'
    AND COLUMN_NAME = 'vehicle_number'
);
SET @sql_drop_col_num := IF(
  @has_col_num > 0,
  'ALTER TABLE vehicles DROP COLUMN vehicle_number',
  'SELECT 1'
);
PREPARE stmt_col_num FROM @sql_drop_col_num;
EXECUTE stmt_col_num;
DEALLOCATE PREPARE stmt_col_num;
