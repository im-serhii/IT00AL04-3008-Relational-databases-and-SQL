CREATE DATABASE IF NOT EXISTS sauna_booking
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sauna_booking;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_users_email (email)
);

CREATE TABLE bookings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status ENUM('confirmed', 'canceled') NOT NULL DEFAULT 'confirmed',
  contact_name VARCHAR(120) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(50) NOT NULL,
  notes TEXT NULL,
  active_slot_key VARCHAR(64)
    GENERATED ALWAYS AS (
      CASE
        WHEN status = 'confirmed' THEN CONCAT(booking_date, '|', start_time, '|', end_time)
        ELSE NULL
      END
    ) VIRTUAL,
  active_user_slot_key VARCHAR(96)
    GENERATED ALWAYS AS (
      CASE
        WHEN status = 'confirmed' THEN CONCAT(user_id, '|', booking_date, '|', start_time, '|', end_time)
        ELSE NULL
      END
    ) VIRTUAL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_bookings_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  KEY idx_bookings_user_id (user_id),
  KEY idx_bookings_date_status (booking_date, status),
  UNIQUE KEY uk_bookings_active_slot (active_slot_key),
  UNIQUE KEY uk_bookings_active_user_slot (active_user_slot_key)
);
