-- Travel Tempo Rental (Happy Traveller) Demo Seed Data
-- Realistic demo data for Surat, Gujarat

USE travel_tempo_rental;

-- Insert Demo Users (Tempo Owners & Customers in Surat)
INSERT INTO users (id, name, mobile_number, email, profile_image, address, city, area, latitude, longitude)
VALUES
  (1, 'Rajesh Patel', '+919825011223', 'rajesh.patel@happytraveller.in', '/uploads/users/rajesh.jpg', '14, Ambika Nagar Society, Near Varachha Road', 'Surat', 'Varachha', 21.2145000, 72.8594000),
  (2, 'Mahesh Desai', '+919879144556', 'mahesh.desai@happytraveller.in', '/uploads/users/mahesh.jpg', 'Shop 5, Shivalik Complex, Canal Road', 'Surat', 'Adajan', 21.1959000, 72.7933000),
  (3, 'Kiran Solanki', '+919724088990', 'kiran.solanki@happytraveller.in', '/uploads/users/kiran.jpg', '22, Gayatri Krupa, Near Udhna Darwaja', 'Surat', 'Udhna', 21.1702000, 72.8311000),
  (4, 'Neha Mehta', '+919909033445', 'neha.mehta@gmail.com', '/uploads/users/neha.jpg', 'B-402, Vesu Heights, VIP Road', 'Surat', 'Vesu', 21.1418000, 72.7709000),
  (5, 'Bhavesh Parmar', '+919824577661', 'bhavesh.parmar@gmail.com', '/uploads/users/bhavesh.jpg', '8, Shyam Park, Katargam Main Road', 'Surat', 'Katargam', 21.2266000, 72.8312000)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  email = VALUES(email),
  city = VALUES(city),
  area = VALUES(area);

-- Insert Demo Vehicles (Tempos in Surat, Gujarat)
INSERT INTO vehicles (id, user_id, vehicle_name, vehicle_type, vehicle_number, vehicle_capacity, description, vehicle_photos, city, area, address, latitude, longitude, status)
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
    'active'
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
    'active'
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
    'active'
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
    'active'
  )
ON DUPLICATE KEY UPDATE
  vehicle_name = VALUES(vehicle_name),
  vehicle_type = VALUES(vehicle_type),
  status = VALUES(status);

-- Insert Demo Reviews
INSERT INTO reviews (id, user_id, vehicle_id, rating, review_text, review_image)
VALUES
  (1, 4, 1, 5, 'Booked for our family Saputara trip. Clean interior, cold AC, and Rajeshbhai drove very safely.', NULL),
  (2, 5, 2, 5, 'Urbania was super comfortable for our 2-day Gir trip. Punctual pickup from Adajan.', '/uploads/reviews/review-urbania.jpg'),
  (3, 4, 3, 4, 'Quick and affordable shifting service from Vesu to Ring Road. Helpful driver.', NULL),
  (4, 5, 4, 5, 'Great 26-seater tempo for our community picnic. Sound system and seating were top notch.', NULL)
ON DUPLICATE KEY UPDATE
  rating = VALUES(rating),
  review_text = VALUES(review_text);
