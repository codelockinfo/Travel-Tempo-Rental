-- Migration: 005_add_email_to_inquiries
-- Purpose: Add email column to `inquiries` table for Contact Us form

USE travel_tempo_rental;

ALTER TABLE inquiries
  ADD COLUMN email VARCHAR(150) DEFAULT NULL AFTER mobile_number;
