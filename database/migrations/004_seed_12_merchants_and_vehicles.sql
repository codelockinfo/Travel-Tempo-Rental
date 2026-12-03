-- Migration: 004_seed_12_merchants_and_vehicles
-- Purpose: Seed 12 realistic merchants across 12 distinct Gujarat locations with varied vehicle types, coordinates, and reviews

USE travel_tempo_rental;

-- 1. Ensure default vehicle types exist
INSERT IGNORE INTO vehicle_types (name, default_capacity, description, status, sort_order)
VALUES
  ('Mini Tempo', '750 Kg', 'Compact tempo for narrow city lanes and quick local deliveries.', 'active', 1),
  ('Tata Ace', '750 Kg', 'Popular Chhota Hathi mini truck for shifting and commercial parcel loads.', 'active', 2),
  ('Pickup', '1000 Kg', 'Open pickup carrier ideal for hardware, furniture, and medium goods.', 'active', 3),
  ('12 Ft', '1500 Kg', 'Medium-sized 12 ft carrier suitable for 1-2 BHK shifting and textile goods.', 'active', 4),
  ('14 Ft', '2500 Kg', 'Spacious 14 ft tempo for heavy commercial cargo and intercity moves.', 'active', 5),
  ('17 Ft', '3500 Kg', 'Large 17 ft carrier for bulk industrial transport and full home shifting.', 'active', 6),
  ('Tempo Traveller', '17 Seater', 'AC/Non-AC passenger tempo traveller for family tours, weddings, and group trips.', 'active', 7),
  ('Goods Tempo', '1000 Kg', 'Reliable commercial goods carrier for Surat local and GIDC logistics.', 'active', 8);

-- 2. Insert 12 Realistic Merchants across 12 different locations
INSERT IGNORE INTO merchants (id, name, mobile_number, email, status, address, city, area, latitude, longitude, created_at)
VALUES
  (101, 'Harshadbhai Chauhan', '+919825101101', 'harshad.chauhan@happytraveller.in', 'active', 'Shop 4, LP Savani Circle, Adajan', 'Surat', 'Adajan', 21.1992000, 72.7854000, DATE_SUB(NOW(), INTERVAL 25 DAY)),
  (102, 'Nitinbhai Prajapati', '+919825101102', 'nitin.prajapati@happytraveller.in', 'active', '18, Mini Bazar Road, Varachha', 'Surat', 'Varachha', 21.2128000, 72.8602000, DATE_SUB(NOW(), INTERVAL 21 DAY)),
  (103, 'Dipakbhai Gohil', '+919825101103', 'dipak.gohil@happytraveller.in', 'active', 'B-12, VIP Road, Near RahulRaj Mall, Vesu', 'Surat', 'Vesu', 21.1436000, 72.7731000, DATE_SUB(NOW(), INTERVAL 16 DAY)),
  (104, 'Rameshbhai Makwana', '+919825101104', 'ramesh.makwana@happytraveller.in', 'active', 'Plot 9, Gajera Circle, Katargam', 'Surat', 'Katargam', 21.2291000, 72.8337000, DATE_SUB(NOW(), INTERVAL 14 DAY)),
  (105, 'Prakashbhai Rathod', '+919825101105', 'prakash.rathod@happytraveller.in', 'active', 'Near Udhna Three Roads, Udhna', 'Surat', 'Udhna', 21.1715000, 72.8358000, DATE_SUB(NOW(), INTERVAL 11 DAY)),
  (106, 'Sanjaybhai Modi', '+919825101106', 'sanjay.modi@happytraveller.in', 'active', 'Gaurav Path, Near Dumas Road, Piplod', 'Surat', 'Piplod', 21.1562000, 72.7819000, DATE_SUB(NOW(), INTERVAL 8 DAY)),
  (107, 'Jigneshbhai Kothari', '+919825101107', 'jignesh.kothari@happytraveller.in', 'active', '11, Jawahar Chowk, Maninagar', 'Ahmedabad', 'Maninagar', 22.9962000, 72.6020000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
  (108, 'Ketanbhai Trivedi', '+919825101108', 'ketan.trivedi@happytraveller.in', 'active', 'Near Shivranjani Cross Road, Satellite', 'Ahmedabad', 'Satellite', 23.0258000, 72.5292000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
  (109, 'Vikasbhai Joshi', '+919825101109', 'vikas.joshi@happytraveller.in', 'active', '24, RC Dutt Road, Alkapuri', 'Vadodara', 'Alkapuri', 22.3107000, 73.1726000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
  (110, 'Pareshbhai Bhatt', '+919825101110', 'paresh.bhatt@happytraveller.in', 'blocked', 'Near KKV Hall, Kalawad Road', 'Rajkot', 'Kalawad Road', 22.2889000, 70.7707000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (111, 'Manishbhai Vaghela', '+919825101111', 'manish.vaghela@happytraveller.in', 'active', 'Near Lunsikui Ground, Navsari', 'Navsari', 'Lunsikui', 20.9467000, 72.9520000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (112, 'Alpeshbhai Panchal', '+919825101112', 'alpesh.panchal@happytraveller.in', 'active', 'Plot 45, GIDC Phase 2, Vapi', 'Vapi', 'GIDC Phase 2', 20.3718000, 72.9046000, NOW());

-- 3. Insert Vehicles for the 12 Merchants covering all Vehicle Types
INSERT IGNORE INTO vehicles (id, merchant_id, vehicle_type_id, vehicle_name, vehicle_capacity, description, vehicle_photos, city, area, address, latitude, longitude, status, created_at)
VALUES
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
  (112, 112, (SELECT id FROM vehicle_types WHERE name = '14 Ft' LIMIT 1), '14 Ft', '2500 Kg', '14 ft commercial tempo for Vapi GIDC industrial goods & Surat deliveries.', JSON_ARRAY(), 'Vapi', 'GIDC Phase 2', 'GIDC Phase 2, Vapi', 20.3718000, 72.9046000, 'active', NOW());

-- 4. Add realistic customer reviews for the new vehicles
INSERT IGNORE INTO reviews (id, vehicle_id, reviewer_name, reviewer_mobile, rating, review_text)
VALUES
  (101, 101, 'Krunal Desai', '+919825400101', 5, 'On-time pickup in Adajan and very reasonable rate for 1BHK shifting.'),
  (102, 102, 'Meera Shah', '+919825400102', 4, 'Quick textile delivery in Varachha, driver was polite and careful.'),
  (103, 103, 'Rohan Mehta', '+919825400103', 5, 'Very clean 17-seater Tempo Traveller for our family Saputara weekend trip.'),
  (104, 105, 'Hitesh Patel', '+919825400104', 5, 'Closed 12 Ft container kept our furniture completely safe from dust.'),
  (105, 107, 'Darshan Pandya', '+919825400105', 4, 'Smooth Ahmedabad to Surat transport with timely delivery.'),
  (106, 109, 'Sneha Kulkarni', '+919825400106', 5, 'Best goods tempo service in Alkapuri, Vadodara. Zero hassle.');
