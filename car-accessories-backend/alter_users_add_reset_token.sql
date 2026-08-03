-- Run this in phpMyAdmin (SQL tab) on car_accessories_db
-- Adds password-reset support to the users table.

ALTER TABLE users
ADD COLUMN reset_token VARCHAR(255) NULL AFTER password,
ADD COLUMN reset_token_expires DATETIME NULL AFTER reset_token;
