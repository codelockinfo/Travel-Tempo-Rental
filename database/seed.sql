-- Travel Tempo Rental (Happy Traveller) Demo Seed Data
-- Realistic demo data for Surat & Gujarat locations

USE travel_tempo_rental;

-- Insert Demo Merchants (Tempo Owners)
INSERT INTO merchants (id, name, mobile_number, email, status, profile_image, address, city, area, latitude, longitude, created_at)
VALUES
  (1, 'Rajesh Patel', '+919825011223', 'rajesh.patel@happytraveller.in', 'active', '/uploads/users/rajesh.jpg', '14, Ambika Nagar Society, Near Varachha Road', 'Surat', 'Varachha', 21.2145000, 72.8594000, DATE_SUB(NOW(), INTERVAL 18 DAY)),
  (2, 'Mahesh Desai', '+919879144556', 'mahesh.desai@happytraveller.in', 'active', '/uploads/users/mahesh.jpg', 'Shop 5, Shivalik Complex, Canal Road', 'Surat', 'Adajan', 21.1959000, 72.7933000, DATE_SUB(NOW(), INTERVAL 10 DAY)),
  (3, 'Kiran Solanki', '+919724088990', 'kiran.solanki@happytraveller.in', 'active', '/uploads/users/kiran.jpg', '22, Gayatri Krupa, Near Udhna Darwaja', 'Surat', 'Udhna', 21.1702000, 72.8311000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (7, 'Suresh Jadeja', '+919898112233', 'suresh.jadeja@happytraveller.in', 'blocked', NULL, '10, Shantinagar, Pandesara GIDC', 'Surat', 'Pandesara', 21.1502000, 72.8285000, NOW()),
  (101, 'Harshadbhai Chauhan', '+919825101101', 'harshad.chauhan@happytraveller.in', 'active', NULL, 'Shop 4, LP Savani Circle, Adajan', 'Surat', 'Adajan', 21.1992000, 72.7854000, DATE_SUB(NOW(), INTERVAL 25 DAY)),
  (102, 'Nitinbhai Prajapati', '+919825101102', 'nitin.prajapati@happytraveller.in', 'active', NULL, '18, Mini Bazar Road, Varachha', 'Surat', 'Varachha', 21.2128000, 72.8602000, DATE_SUB(NOW(), INTERVAL 21 DAY)),
  (103, 'Dipakbhai Gohil', '+919825101103', 'dipak.gohil@happytraveller.in', 'active', NULL, 'B-12, VIP Road, Near RahulRaj Mall, Vesu', 'Surat', 'Vesu', 21.1436000, 72.7731000, DATE_SUB(NOW(), INTERVAL 16 DAY)),
  (104, 'Rameshbhai Makwana', '+919825101104', 'ramesh.makwana@happytraveller.in', 'active', NULL, 'Plot 9, Gajera Circle, Katargam', 'Surat', 'Katargam', 21.2291000, 72.8337000, DATE_SUB(NOW(), INTERVAL 14 DAY)),
  (105, 'Prakashbhai Rathod', '+919825101105', 'prakash.rathod@happytraveller.in', 'active', NULL, 'Near Udhna Three Roads, Udhna', 'Surat', 'Udhna', 21.1715000, 72.8358000, DATE_SUB(NOW(), INTERVAL 11 DAY)),
  (106, 'Sanjaybhai Modi', '+919825101106', 'sanjay.modi@happytraveller.in', 'active', NULL, 'Gaurav Path, Near Dumas Road, Piplod', 'Surat', 'Piplod', 21.1562000, 72.7819000, DATE_SUB(NOW(), INTERVAL 8 DAY)),
  (107, 'Jigneshbhai Kothari', '+919825101107', 'jignesh.kothari@happytraveller.in', 'active', NULL, '11, Jawahar Chowk, Maninagar', 'Ahmedabad', 'Maninagar', 22.9962000, 72.6020000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
  (108, 'Ketanbhai Trivedi', '+919825101108', 'ketan.trivedi@happytraveller.in', 'active', NULL, 'Near Shivranjani Cross Road, Satellite', 'Ahmedabad', 'Satellite', 23.0258000, 72.5292000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
  (109, 'Vikasbhai Joshi', '+919825101109', 'vikas.joshi@happytraveller.in', 'active', NULL, '24, RC Dutt Road, Alkapuri', 'Vadodara', 'Alkapuri', 22.3107000, 73.1726000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
  (110, 'Pareshbhai Bhatt', '+919825101110', 'paresh.bhatt@happytraveller.in', 'blocked', NULL, 'Near KKV Hall, Kalawad Road', 'Rajkot', 'Kalawad Road', 22.2889000, 70.7707000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (111, 'Manishbhai Vaghela', '+919825101111', 'manish.vaghela@happytraveller.in', 'active', NULL, 'Near Lunsikui Ground, Navsari', 'Navsari', 'Lunsikui', 20.9467000, 72.9520000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (112, 'Alpeshbhai Panchal', '+919825101112', 'alpesh.panchal@happytraveller.in', 'active', NULL, 'Plot 45, GIDC Phase 2, Vapi', 'Vapi', 'GIDC Phase 2', 20.3718000, 72.9046000, NOW())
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

-- Insert Default Vehicle Types
INSERT INTO vehicle_types (name, default_capacity, description, status, sort_order)
VALUES
  ('Mini Tempo', '750 Kg', 'Compact tempo for narrow city lanes and quick local deliveries.', 'active', 1),
  ('Tata Ace', '750 Kg', 'Popular Chhota Hathi mini truck for shifting and commercial parcel loads.', 'active', 2),
  ('Pickup', '1000 Kg', 'Open pickup carrier ideal for hardware, furniture, and medium goods.', 'active', 3),
  ('12 Ft', '1500 Kg', 'Medium-sized 12 ft carrier suitable for 1-2 BHK shifting and textile goods.', 'active', 4),
  ('14 Ft', '2500 Kg', 'Spacious 14 ft tempo for heavy commercial cargo and intercity moves.', 'active', 5),
  ('17 Ft', '3500 Kg', 'Large 17 ft carrier for bulk industrial transport and full home shifting.', 'active', 6),
  ('Tempo Traveller', '17 Seater', 'AC/Non-AC passenger tempo traveller for family tours, weddings, and group trips.', 'active', 7),
  ('Goods Tempo', '1000 Kg', 'Reliable commercial goods carrier for Surat local and GIDC logistics.', 'active', 8)
ON DUPLICATE KEY UPDATE
  default_capacity = VALUES(default_capacity),
  description = VALUES(description),
  sort_order = VALUES(sort_order);

-- Insert Demo Vehicles
INSERT INTO vehicles (id, merchant_id, vehicle_type_id, vehicle_name, vehicle_capacity, description, vehicle_photos, city, area, address, latitude, longitude, status, created_at)
VALUES
  (1, 1, (SELECT id FROM vehicle_types WHERE name = 'Tempo Traveller' LIMIT 1), 'Tempo Traveller', '17 Seater', 'Well-maintained 17-seater AC Tempo Traveller ideal for family tours, wedding travel, and outstation trips from Surat.', JSON_ARRAY('/uploads/vehicles/traveller-17-1.jpg', '/uploads/vehicles/traveller-17-2.jpg'), 'Surat', 'Varachha', 'Near Hirabaug Circle, Varachha Road, Surat', 21.2158000, 72.8610000, 'active', DATE_SUB(NOW(), INTERVAL 18 DAY)),
  (2, 2, (SELECT id FROM vehicle_types WHERE name = 'Tempo Traveller' LIMIT 1), 'Tempo Traveller', '14 Seater', 'Premium push-back seats, dual AC, charging ports at every seat, and spacious luggage area for corporate & family tours.', JSON_ARRAY('/uploads/vehicles/urbania-14-1.jpg', '/uploads/vehicles/urbania-14-2.jpg'), 'Surat', 'Adajan', 'Near Gujarat Gas Circle, Adajan, Surat', 21.1965000, 72.7945000, 'active', DATE_SUB(NOW(), INTERVAL 10 DAY)),
  (3, 3, (SELECT id FROM vehicle_types WHERE name = 'Goods Tempo' LIMIT 1), 'Goods Tempo', '750 Kg', 'Reliable mini goods carrier for local Surat shifting, textile parcel delivery, and commercial transport.', JSON_ARRAY('/uploads/vehicles/tata-ace-1.jpg'), 'Surat', 'Udhna', 'Near Udhna Railway Station, Udhna, Surat', 21.1695000, 72.8325000, 'active', DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (4, 1, (SELECT id FROM vehicle_types WHERE name = 'Tempo Traveller' LIMIT 1), 'Tempo Traveller', '26 Seater', 'Spacious 26-seater AC Tempo Traveller with LED screen and music system, perfect for group pilgrimages and picnics.', JSON_ARRAY('/uploads/vehicles/traveller-26-1.jpg', '/uploads/vehicles/traveller-26-2.jpg'), 'Surat', 'Piplod', 'Dumas Road, Near VR Mall, Piplod, Surat', 21.1539000, 72.7832000, 'active', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (5, 7, (SELECT id FROM vehicle_types WHERE name = 'Goods Tempo' LIMIT 1), 'Goods Tempo', '1000 Kg', 'Heavy-duty commercial goods carrier available across Pandesara and Sachin GIDC.', JSON_ARRAY('/uploads/vehicles/supro-1.jpg'), 'Surat', 'Pandesara', 'Near Pandesara GIDC Main Gate, Surat', 21.1510000, 72.8290000, 'inactive', NOW()),
  (101, 101, (SELECT id FROM vehicle_types WHERE name = 'Mini Tempo' LIMIT 1), 'Mini Tempo', '750 Kg', 'Quick 1BHK shifting, home furniture, and parcel pickup across Adajan and Pal.', JSON_ARRAY(), 'Surat', 'Adajan', 'LP Savani Circle, Adajan, Surat', 21.1992000, 72.7854000, 'active', DATE_SUB(NOW(), INTERVAL 25 DAY)),
  (102, 102, (SELECT id FROM vehicle_types WHERE name = 'Tata Ace' LIMIT 1), 'Tata Ace', '750 Kg', 'Daily textile parcel & diamond market goods transport around Varachha.', JSON_ARRAY(), 'Surat', 'Varachha', 'Mini Bazar Road, Varachha, Surat', 21.2128000, 72.8602000, 'active', DATE_SUB(NOW(), INTERVAL 21 DAY)),
  (103, 103, (SELECT id FROM vehicle_types WHERE name = 'Tempo Traveller' LIMIT 1), 'Tempo Traveller', '17 Seater', '17-seater pushback AC Tempo Traveller for Saputara, Dwarka & wedding tours.', JSON_ARRAY(), 'Surat', 'Vesu', 'VIP Road, Vesu, Surat', 21.1436000, 72.7731000, 'active', DATE_SUB(NOW(), INTERVAL 16 DAY)),
  (104, 104, (SELECT id FROM vehicle_types WHERE name = 'Pickup' LIMIT 1), 'Pickup', '1000 Kg', 'Open-body Bolero Pickup for hardware, tiles, and industrial shifting.', JSON_ARRAY(), 'Surat', 'Katargam', 'Gajera Circle, Katargam, Surat', 21.2291000, 72.8337000, 'active', DATE_SUB(NOW(), INTERVAL 14 DAY)),
  (105, 105, (SELECT id FROM vehicle_types WHERE name = '12 Ft' LIMIT 1), '12 Ft', '1500 Kg', '12 ft closed container tempo for safe household shifting & electronics.', JSON_ARRAY(), 'Surat', 'Udhna', 'Udhna Three Roads, Udhna, Surat', 21.1715000, 72.8358000, 'active', DATE_SUB(NOW(), INTERVAL 11 DAY)),
  (106, 106, (SELECT id FROM vehicle_types WHERE name = '14 Ft' LIMIT 1), '14 Ft', '2500 Kg', 'Spacious 14 ft carrier for 2-3 BHK shifting and outstation Gujarat loads.', JSON_ARRAY(), 'Surat', 'Piplod', 'Gaurav Path, Piplod, Surat', 21.1562000, 72.7819000, 'active', DATE_SUB(NOW(), INTERVAL 8 DAY)),
  (107, 107, (SELECT id FROM vehicle_types WHERE name = '17 Ft' LIMIT 1), '17 Ft', '3500 Kg', 'Heavy 17 ft Eicher carrier for Ahmedabad to Surat/Mumbai commercial cargo.', JSON_ARRAY(), 'Ahmedabad', 'Maninagar', 'Jawahar Chowk, Maninagar, Ahmedabad', 22.9962000, 72.6020000, 'active', DATE_SUB(NOW(), INTERVAL 6 DAY)),
  (108, 108, (SELECT id FROM vehicle_types WHERE name = 'Tempo Traveller' LIMIT 1), 'Tempo Traveller', '20 Seater', '20-seater luxury AC Tempo Traveller with LED & music system for group trips.', JSON_ARRAY(), 'Ahmedabad', 'Satellite', 'Shivranjani Cross Road, Satellite, Ahmedabad', 23.0258000, 72.5292000, 'active', DATE_SUB(NOW(), INTERVAL 5 DAY)),
  (109, 109, (SELECT id FROM vehicle_types WHERE name = 'Goods Tempo' LIMIT 1), 'Goods Tempo', '1000 Kg', 'Trusted local & GIDC goods carrier across Vadodara and Makarpura.', JSON_ARRAY(), 'Vadodara', 'Alkapuri', 'RC Dutt Road, Alkapuri, Vadodara', 22.3107000, 73.1726000, 'active', DATE_SUB(NOW(), INTERVAL 4 DAY)),
  (110, 110, (SELECT id FROM vehicle_types WHERE name = 'Pickup' LIMIT 1), 'Pickup', '1200 Kg', 'Commercial pickup carrier serving Rajkot and Saurashtra routes.', JSON_ARRAY(), 'Rajkot', 'Kalawad Road', 'Near KKV Hall, Kalawad Road, Rajkot', 22.2889000, 70.7707000, 'inactive', DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (111, 111, (SELECT id FROM vehicle_types WHERE name = 'Tata Ace' LIMIT 1), 'Tata Ace', '800 Kg', 'Affordable Tata Ace Gold for Navsari local shifting and agri/shop transport.', JSON_ARRAY(), 'Navsari', 'Lunsikui', 'Near Lunsikui Ground, Navsari', 20.9467000, 72.9520000, 'active', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (112, 112, (SELECT id FROM vehicle_types WHERE name = '14 Ft' LIMIT 1), '14 Ft', '2500 Kg', '14 ft commercial tempo for Vapi GIDC industrial goods & Surat deliveries.', JSON_ARRAY(), 'Vapi', 'GIDC Phase 2', 'GIDC Phase 2, Vapi', 20.3718000, 72.9046000, 'active', NOW())
ON DUPLICATE KEY UPDATE
  vehicle_name = VALUES(vehicle_name),
  vehicle_type_id = VALUES(vehicle_type_id),
  status = VALUES(status),
  created_at = VALUES(created_at);

-- Insert Demo Reviews
INSERT INTO reviews (id, vehicle_id, reviewer_name, reviewer_mobile, rating, review_text, review_image)
VALUES
  (1, 1, 'Neha Mehta', '+919909033445', 5, 'Booked for our family Saputara trip. Clean interior, cold AC, and Rajeshbhai drove very safely.', NULL),
  (2, 2, 'Bhavesh Parmar', '+919824577661', 5, 'Urbania was super comfortable for our 2-day Gir trip. Punctual pickup from Adajan.', '/uploads/reviews/review-urbania.jpg'),
  (3, 3, 'Neha Mehta', '+919909033445', 4, 'Quick and affordable shifting service from Vesu to Ring Road. Helpful driver.', NULL),
  (4, 4, 'Bhavesh Parmar', '+919824577661', 5, 'Great 26-seater tempo for our community picnic. Sound system and seating were top notch.', NULL),
  (101, 101, 'Krunal Desai', '+919825400101', 5, 'On-time pickup in Adajan and very reasonable rate for 1BHK shifting.', NULL),
  (102, 102, 'Meera Shah', '+919825400102', 4, 'Quick textile delivery in Varachha, driver was polite and careful.', NULL),
  (103, 103, 'Rohan Mehta', '+919825400103', 5, 'Very clean 17-seater Tempo Traveller for our family Saputara weekend trip.', NULL),
  (104, 105, 'Hitesh Patel', '+919825400104', 5, 'Closed 12 Ft container kept our furniture completely safe from dust.', NULL),
  (105, 107, 'Darshan Pandya', '+919825400105', 4, 'Smooth Ahmedabad to Surat transport with timely delivery.', NULL),
  (106, 109, 'Sneha Kulkarni', '+919825400106', 5, 'Best goods tempo service in Alkapuri, Vadodara. Zero hassle.', NULL)
ON DUPLICATE KEY UPDATE
  reviewer_name = VALUES(reviewer_name),
  reviewer_mobile = VALUES(reviewer_mobile),
  rating = VALUES(rating),
  review_text = VALUES(review_text);
