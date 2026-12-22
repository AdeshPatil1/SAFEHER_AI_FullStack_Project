CREATE DATABASE IF NOT EXISTS safeher_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE safeher_db;
-- Spring Data JPA creates/updates the users and emergency_contacts tables in development.
-- Production: replace ddl-auto=update with managed Flyway/Liquibase migrations.
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  trigger_method VARCHAR(40) NOT NULL,
  status VARCHAR(30) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_alert_user_time (user_id, created_at)
);
CREATE TABLE IF NOT EXISTS location_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  alert_id BIGINT NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  accuracy_m DECIMAL(8,2),
  captured_at TIMESTAMP NOT NULL,
  INDEX idx_location_alert_time (alert_id, captured_at),
  CONSTRAINT fk_location_alert FOREIGN KEY (alert_id) REFERENCES emergency_alerts(id) ON DELETE CASCADE
);
