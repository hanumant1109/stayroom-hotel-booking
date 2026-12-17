-- ============================================================================
-- STAYROOM Satara — MySQL / MariaDB Schema (XAMPP / phpMyAdmin Compatible)
-- ============================================================================
-- NOTE: Do NOT run this automatically from the app. Import this file manually
-- via XAMPP Control Panel -> MySQL Admin (phpMyAdmin) -> Import, or MySQL CLI:
--   mysql -u root < backend/database/schema.sql
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `stayroom_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `stayroom_db`;

-- ----------------------------------------------------------------------------
-- 1. Users Table (Customers / Guests, Staff, and Admins)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `mobile` VARCHAR(25) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'staff', 'admin') NOT NULL DEFAULT 'user',
  `staff_id` VARCHAR(40) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_staff_id` (`staff_id`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Rooms Table (STAYROOM Satara Inventory & Tariffs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `rooms` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `room_key` VARCHAR(40) NOT NULL,
  `room_no` VARCHAR(30) NOT NULL,
  `room_type` VARCHAR(40) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `available_units` INT UNSIGNED NOT NULL DEFAULT 1,
  `breakfast_included` TINYINT(1) NOT NULL DEFAULT 0,
  `housekeeping_status` ENUM('Ready', 'Cleaning', 'Inspected') NOT NULL DEFAULT 'Ready',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rooms_key` (`room_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Bookings Table (Reservations linked to Users & Rooms)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_code` VARCHAR(30) NOT NULL,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `guest_name` VARCHAR(120) NOT NULL,
  `room_key` VARCHAR(40) NOT NULL,
  `room_name` VARCHAR(120) NOT NULL,
  `check_in` DATE NOT NULL,
  `check_out` DATE NOT NULL,
  `guests_count` INT UNSIGNED NOT NULL DEFAULT 1,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `payment_method` ENUM('UPI', 'Card', 'Pay at Hotel') NOT NULL DEFAULT 'UPI',
  `status` ENUM('Confirmed', 'Checked-In', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bookings_code` (`booking_code`),
  KEY `idx_bookings_user_id` (`user_id`),
  KEY `idx_bookings_room_key` (`room_key`),
  CONSTRAINT `fk_bookings_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_room`
    FOREIGN KEY (`room_key`) REFERENCES `rooms` (`room_key`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Default Room Categories Seed Data
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `rooms`
  (`room_key`, `room_no`, `room_type`, `name`, `price`, `available_units`, `breakfast_included`, `housekeeping_status`)
VALUES
  ('single', '101-104', 'Single', 'Single AC Room', 1699.00, 4, 0, 'Ready'),
  ('double', '201-204', 'Double', 'Double AC Room', 2499.00, 3, 0, 'Ready'),
  ('deluxe', '301-303', 'Deluxe', 'Deluxe King Room', 3499.00, 2, 1, 'Inspected'),
  ('suite',  '401-402', 'Suite',  'Executive Suite',  5299.00, 1, 1, 'Ready');
