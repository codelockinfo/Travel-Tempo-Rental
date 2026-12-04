-- Migration: 002_create_vehicle_types_table
-- Purpose: Create Admin-managed `vehicle_types` master table (with image & description) and link `vehicles.vehicle_type_id`

USE travel_tempo_rental;

CREATE TABLE IF NOT EXISTS vehicle_types (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  default_capacity VARCHAR(50) DEFAULT NULL,
  description VARCHAR(500) DEFAULT NULL,
  image VARCHAR(255) DEFAULT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vehicle_types_name (name),
  INDEX idx_vehicle_types_status (status),
  INDEX idx_vehicle_types_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE vehicles
  MODIFY COLUMN vehicle_number VARCHAR(30) DEFAULT NULL,
  ADD COLUMN vehicle_type_id INT UNSIGNED DEFAULT NULL AFTER merchant_id,
  ADD INDEX idx_vehicles_type_id (vehicle_type_id),
  ADD CONSTRAINT fk_vehicles_type
    FOREIGN KEY (vehicle_type_id) REFERENCES vehicle_types(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;

UPDATE vehicles v
INNER JOIN vehicle_types vt ON LOWER(vt.name) = LOWER(v.vehicle_type)
SET v.vehicle_type_id = vt.id
WHERE v.vehicle_type_id IS NULL;
