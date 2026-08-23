-- ATBU Commercial Vehicle Registration & Task Management System
-- Relational schema (MySQL 8.0+)

CREATE DATABASE IF NOT EXISTS atbu_cvms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE atbu_cvms;

-- ------------------------------------------------------------
-- DRIVERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS drivers (
  id              VARCHAR(20)  PRIMARY KEY,
  name            VARCHAR(120) NOT NULL,
  phone           VARCHAR(30)  NOT NULL,
  license_no      VARCHAR(40)  NOT NULL,
  status          ENUM('pending','verified','suspended') NOT NULL DEFAULT 'pending',
  date_registered DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- USERS (login accounts for admin / office / driver roles)
-- A 'driver' role user is linked to a row in `drivers` via driver_id.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('admin','office','driver') NOT NULL,
  driver_id       VARCHAR(20) NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- ROUTES (campus routes: Gubi / Yelwa / Awala corridors)
-- stops stored as JSON array of stop names, in order
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS routes (
  id      VARCHAR(20)  PRIMARY KEY,
  name    VARCHAR(150) NOT NULL,
  stops   JSON NOT NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- VEHICLES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicles (
  id              VARCHAR(20)  PRIMARY KEY,
  plate_no        VARCHAR(30)  NOT NULL UNIQUE,
  category        ENUM('shuttle_bus','keke_conventional','keke_solar') NOT NULL,
  driver_id       VARCHAR(20)  NULL,
  route_id        VARCHAR(20)  NULL,
  status          ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
  date_registered DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_vehicles_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
  CONSTRAINT fk_vehicles_route  FOREIGN KEY (route_id)  REFERENCES routes(id)  ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- TRIPS / TASKS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trips (
  id            VARCHAR(20)  PRIMARY KEY,
  vehicle_id    VARCHAR(20)  NOT NULL,
  driver_id     VARCHAR(20)  NOT NULL,
  route_id      VARCHAR(20)  NOT NULL,
  assigned_by   VARCHAR(120) NOT NULL,
  status        ENUM('assigned','in_progress','completed','cancelled') NOT NULL DEFAULT 'assigned',
  assigned_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at  DATETIME NULL,
  notes         TEXT NULL,
  CONSTRAINT fk_trips_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  CONSTRAINT fk_trips_driver  FOREIGN KEY (driver_id)  REFERENCES drivers(id)  ON DELETE CASCADE,
  CONSTRAINT fk_trips_route   FOREIGN KEY (route_id)   REFERENCES routes(id)   ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_category ON vehicles(category);
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_trips_driver ON trips(driver_id);
CREATE INDEX idx_trips_vehicle ON trips(vehicle_id);
