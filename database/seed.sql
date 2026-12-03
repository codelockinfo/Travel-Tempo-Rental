-- Travel Tempo Rental (Happy Traveller) Demo Seed Data
-- Realistic demo data for Surat, Gujarat

USE travel_tempo_rental;

-- Insert Demo Merchants (Tempo Owners)
INSERT INTO merchants (id, name, mobile_number, email, status, profile_image, address, city, area, latitude, longitude, created_at)
VALUES
  (1, 'Rajesh Patel', '+919825011223', 'rajesh.patel@happytraveller.in', 'active', '/uploads/users/rajesh.jpg', '14, Ambika Nagar Society, Near Varachha Road', 'Surat', 'Varachha', 21.2145000, 72.8594000, DATE_SUB(NOW(), INTERVAL 18 DAY)),
  (2, 'Mahesh Desai', '+919879144556', 'mahesh.desai@happytraveller.in', 'active', '/uploads/users/mahesh.jpg', 'Shop 5, Shivalik Complex, Canal Road', 'Surat', 'Adajan', 21.1959000, 72.7933000, DATE_SUB(NOW(), INTERVAL 10 DAY)),
  (3, 'Kiran Solanki', '+919724088990', 'kiran.solanki@happytraveller.in', 'active', '/uploads/users/kiran.jpg', '22, Gayatri Krupa, Near Udhna Darwaja', 'Surat', 'Udhna', 21.1702000, 72.8311000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (7, 'Suresh Jadeja', '+919898112233', 'suresh.jadeja@happytraveller.in', 'blocked', NULL, '10, Shantinagar, Pandesara GIDC', 'Surat', 'Pandesara', 21.1502000, 72.8285000, NOW())
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  email = VALUES(email),
  status = VALUES(status),
  city = VALUES(city),
  area = VALUES(area),
  created_at = VALUES(created_at);

-- Insert Default Admin
INSERT INTO admins (id, name, email, status)
VALUES
  (1, 'Happy Traveller Admin', 'codelock2021@gmail.com', 'active')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  status = VALUES(status);

-- Insert Demo Vehicles (Tempos in Surat, Gujarat)
INSERT INTO vehicles (id, merchant_id, vehicle_name, vehicle_type, vehicle_number, vehicle_capacity, description, vehicle_photos, city, area, address, latitude, longitude, status, created_at)
VALUES
  (
    1,
    1,
    'Force Traveller 17-Seater Luxury AC',
    'Tempo Traveller',
    'GJ-05-BT-4512',
    '17 Seater',
    'Well-maintained 17-seater AC Tempo Traveller ideal for family tours, wedding travel, and outstation trips from Surat.',
    JSON_ARRAY('/uploads/vehicles/traveller-17-1.jpg', '/uploads/vehicles/traveller-17-2.jpg'),
    'Surat',
    'Varachha',
    'Near Hirabaug Circle, Varachha Road, Surat',
    21.2158000,
    72.8610000,
    'active',
    DATE_SUB(NOW(), INTERVAL 18 DAY)
  ),
  (
    2,
    2,
    'Force Urbania 14-Seater Premium',
    'Urbania',
    'GJ-05-CU-7890',
    '14 Seater',
    'Premium push-back seats, dual AC, charging ports at every seat, and spacious luggage area for corporate & family tours.',
    JSON_ARRAY('/uploads/vehicles/urbania-14-1.jpg', '/uploads/vehicles/urbania-14-2.jpg'),
    'Surat',
    'Adajan',
    'Near Gujarat Gas Circle, Adajan, Surat',
    21.1965000,
    72.7945000,
    'active',
    DATE_SUB(NOW(), INTERVAL 10 DAY)
  ),
  (
    3,
    3,
    'Tata Ace Gold Goods Tempo',
    'Goods Tempo',
    'GJ-05-AZ-3321',
    '750 Kg',
    'Reliable mini goods carrier for local Surat shifting, textile parcel delivery, and commercial transport.',
    JSON_ARRAY('/uploads/vehicles/tata-ace-1.jpg'),
    'Surat',
    'Udhna',
    'Near Udhna Railway Station, Udhna, Surat',
    21.1695000,
    72.8325000,
    'active',
    DATE_SUB(NOW(), INTERVAL 3 DAY)
  ),
  (
    4,
    1,
    'Force Traveller 26-Seater Maharaja',
    'Tempo Traveller',
    'GJ-05-BX-9014',
    '26 Seater',
    'Spacious 26-seater AC Tempo Traveller with LED screen and music system, perfect for group pilgrimages and picnics.',
    JSON_ARRAY('/uploads/vehicles/traveller-26-1.jpg', '/uploads/vehicles/traveller-26-2.jpg'),
    'Surat',
    'Piplod',
    'Dumas Road, Near VR Mall, Piplod, Surat',
    21.1539000,
    72.7832000,
    'active',
    DATE_SUB(NOW(), INTERVAL 1 DAY)
  ),
  (
    5,
    7,
    'Mahindra Supro Cargo Tempo',
    'Goods Tempo',
    'GJ-05-AT-6789',
    '1000 Kg',
    'Heavy-duty commercial goods carrier available across Pandesara and Sachin GIDC.',
    JSON_ARRAY('/uploads/vehicles/supro-1.jpg'),
    'Surat',
    'Pandesara',
    'Near Pandesara GIDC Main Gate, Surat',
    21.1510000,
    72.8290000,
    'inactive',
    NOW()
  )
ON DUPLICATE KEY UPDATE
  vehicle_name = VALUES(vehicle_name),
  vehicle_type = VALUES(vehicle_type),
  status = VALUES(status),
  created_at = VALUES(created_at);

-- Insert Demo Reviews
INSERT INTO reviews (id, vehicle_id, reviewer_name, reviewer_mobile, rating, review_text, review_image)
VALUES
  (1, 1, 'Neha Mehta', '+919909033445', 5, 'Booked for our family Saputara trip. Clean interior, cold AC, and Rajeshbhai drove very safely.', NULL),
  (2, 2, 'Bhavesh Parmar', '+919824577661', 5, 'Urbania was super comfortable for our 2-day Gir trip. Punctual pickup from Adajan.', '/uploads/reviews/review-urbania.jpg'),
  (3, 3, 'Neha Mehta', '+919909033445', 4, 'Quick and affordable shifting service from Vesu to Ring Road. Helpful driver.', NULL),
  (4, 4, 'Bhavesh Parmar', '+919824577661', 5, 'Great 26-seater tempo for our community picnic. Sound system and seating were top notch.', NULL)
ON DUPLICATE KEY UPDATE
  reviewer_name = VALUES(reviewer_name),
  reviewer_mobile = VALUES(reviewer_mobile),
  rating = VALUES(rating),
  review_text = VALUES(review_text);
