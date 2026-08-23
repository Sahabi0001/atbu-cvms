-- Sample data to get the system running immediately.
-- All seeded accounts use the password:  Password123!
-- (bcrypt hash below was generated for that password — change it in production)

USE atbu_cvms;

-- ------------------------------------------------------------
-- ROUTES
-- ------------------------------------------------------------
INSERT INTO routes (id, name, stops) VALUES
('RT-GUB-YEL',  'Gubi ↔ Yelwa Shuttle', JSON_ARRAY('Gubi Campus','Yelwa Campus')),
('RT-GUB-LOOP', 'Gubi Campus Loop',     JSON_ARRAY('Main Gate','Faculty of Computing','Senate Building','Hostels')),
('RT-GUB-AWL',  'Gubi ↔ Awala',         JSON_ARRAY('Gubi Campus','Awala Junction'));

-- ------------------------------------------------------------
-- DRIVERS
-- ------------------------------------------------------------
INSERT INTO drivers (id, name, phone, license_no, status, date_registered) VALUES
('ATBU-DRV-0001', 'Musa Idris',      '0803 221 9910', 'BCH-22-04471', 'verified', '2026-06-02 09:00:00'),
('ATBU-DRV-0002', 'Grace Danladi',   '0806 552 3310', 'BCH-21-08820', 'verified', '2026-06-04 09:00:00'),
('ATBU-DRV-0003', 'Ibrahim Sale',    '0701 998 4432', 'BCH-23-01120', 'pending',  '2026-07-20 09:00:00'),
('ATBU-DRV-0004', 'Chinedu Okafor',  '0812 774 6621', 'BCH-20-09912', 'verified', '2026-05-11 09:00:00');

-- ------------------------------------------------------------
-- VEHICLES
-- ------------------------------------------------------------
INSERT INTO vehicles (id, plate_no, category, driver_id, route_id, status, date_registered) VALUES
('ATBU-VEH-0001', 'BA 221 KJA',   'shuttle_bus',       'ATBU-DRV-0001', 'RT-GUB-YEL',  'active',   '2026-06-02 09:00:00'),
('ATBU-VEH-0002', 'KEKE-114-GB',  'keke_conventional', 'ATBU-DRV-0002', 'RT-GUB-LOOP', 'active',   '2026-06-04 09:00:00'),
('ATBU-VEH-0003', 'SOLAR-009-GB', 'keke_solar',        'ATBU-DRV-0004', 'RT-GUB-AWL',  'active',   '2026-05-11 09:00:00'),
('ATBU-VEH-0004', 'KEKE-207-GB',  'keke_conventional', NULL,            NULL,          'inactive', '2026-07-01 09:00:00');

-- ------------------------------------------------------------
-- TRIPS
-- ------------------------------------------------------------
INSERT INTO trips (id, vehicle_id, driver_id, route_id, assigned_by, status, assigned_at, completed_at, notes) VALUES
('ATBU-TRP-0001', 'ATBU-VEH-0001', 'ATBU-DRV-0001', 'RT-GUB-YEL',  'Transport Office', 'completed',   '2026-08-09 07:30:00', '2026-08-09 08:10:00', 'Morning staff shuttle run'),
('ATBU-TRP-0002', 'ATBU-VEH-0002', 'ATBU-DRV-0002', 'RT-GUB-LOOP', 'Security Unit',    'in_progress', '2026-08-10 08:00:00', NULL,                  'Campus loop, priority: Faculty of Computing exam traffic'),
('ATBU-TRP-0003', 'ATBU-VEH-0003', 'ATBU-DRV-0004', 'RT-GUB-AWL',  'Transport Office', 'assigned',    '2026-08-10 09:15:00', NULL,                  'Solar Keke — Awala student pickup');

-- ------------------------------------------------------------
-- USERS (login accounts) — password for ALL of these is: Password123!
-- ------------------------------------------------------------
INSERT INTO users (name, email, password_hash, role, driver_id) VALUES
('ATBU System Admin',  'admin@atbu.edu.ng',   '$2b$10$597Hm6Mmp1ka.RYYrJQZ/eTIaOZRfXzwPKHoAu/jOQqnz1HgEWGum', 'admin',  NULL),
('Fatima Yusuf',       'transport@atbu.edu.ng','$2b$10$597Hm6Mmp1ka.RYYrJQZ/eTIaOZRfXzwPKHoAu/jOQqnz1HgEWGum', 'office', NULL),
('Musa Idris',         'musa.idris@atbu.edu.ng','$2b$10$597Hm6Mmp1ka.RYYrJQZ/eTIaOZRfXzwPKHoAu/jOQqnz1HgEWGum', 'driver', 'ATBU-DRV-0001'),
('Grace Danladi',      'grace.danladi@atbu.edu.ng','$2b$10$597Hm6Mmp1ka.RYYrJQZ/eTIaOZRfXzwPKHoAu/jOQqnz1HgEWGum', 'driver', 'ATBU-DRV-0002'),
('Chinedu Okafor',     'chinedu.okafor@atbu.edu.ng','$2b$10$597Hm6Mmp1ka.RYYrJQZ/eTIaOZRfXzwPKHoAu/jOQqnz1HgEWGum', 'driver', 'ATBU-DRV-0004');
