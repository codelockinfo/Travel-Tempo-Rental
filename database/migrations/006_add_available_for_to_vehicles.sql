-- Migration: 006_add_available_for_to_vehicles
-- Purpose: Add available_for JSON column to `vehicles` table

USE travel_tempo_rental;

ALTER TABLE vehicles
  ADD COLUMN available_for JSON DEFAULT NULL AFTER description;
