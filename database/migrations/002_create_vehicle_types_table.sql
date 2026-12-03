-- Migration: 002_create_vehicle_types_table
-- Purpose: Create Admin-managed `vehicle_types` master table (with image & description), link `vehicles.vehicle_type_id`, and seed default vehicle types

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

INSERT IGNORE INTO vehicle_types (name, default_capacity, description, status, sort_order)
VALUES
  ('Mini Tempo', '750 Kg', 'Compact tempo for narrow city lanes and quick local deliveries.', 'active', 1),
  ('Tata Ace', '750 Kg', 'Popular Chhota Hathi mini truck for shifting and commercial parcel loads.', 'active', 2),
  ('Pickup', '1000 Kg', 'Open pickup carrier ideal for hardware, furniture, and medium goods.', 'active', 3),
  ('12 Ft', '1500 Kg', 'Medium-sized 12 ft carrier suitable for 1-2 BHK shifting and textile goods.', 'active', 4),
  ('14 Ft', '2500 Kg', 'Spacious 14 ft tempo for heavy commercial cargo and intercity moves.', 'active', 5),
  ('17 Ft', '3500 Kg', 'Large 17 ft carrier for bulk industrial transport and full home shifting.', 'active', 6),
  ('Tempo Traveller', '17 Seater', 'AC/Non-AC passenger tempo traveller for family tours, weddings, and group trips.', 'active', 7),
  ('Goods Tempo', '1000 Kg', 'Reliable commercial goods carrier for Surat local and GIDC logistics.', 'active', 8),
  ('Urbania', '14 Seater', 'Luxury Force Urbania van with push-back seats for corporate & outstation tours.', 'active', 9);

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
