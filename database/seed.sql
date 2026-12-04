-- Travel Tempo Rental (TempoWala) Default Setup Data
-- Seeds default admin only (no dummy merchants, vehicle types, vehicles, or reviews)

USE travel_tempo_rental;

-- Insert Default Admin
INSERT INTO admins (id, name, email, status)
VALUES
  (1, 'TempoWala Admin', 'codelock2021@gmail.com', 'active')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  status = VALUES(status);
